<?php
// Brand & Credit settings.
// GET  /api/admin/brand.php  -> current values
// POST /api/admin/brand.php  (form data) -> save
//   Fields: site_name, show_credit (1/0), credit_url,
//           header_logo / footer_logo / favicon (files), remove_header_logo / remove_footer_logo / remove_favicon
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('brand', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['brand' => brand_settings()]);
}

// A file bigger than the server limit empties $_POST
if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_fields_error(['site_name' => 'The upload is too large']);
}

$name       = trim((string) ($_POST['site_name'] ?? ''));
$showCredit = !empty($_POST['show_credit']);
$creditUrl  = trim((string) ($_POST['credit_url'] ?? ''));

$errors = [];
if ($name === '') $errors['site_name'] = 'Enter the website name';
elseif (mb_strlen($name) < 2 || mb_strlen($name) > 100) $errors['site_name'] = 'Website name must be 2 to 100 characters';

// The credit link must be a real web address
if ($creditUrl !== '' && (!filter_var($creditUrl, FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $creditUrl) || strlen($creditUrl) > 255)) {
    $errors['credit_url'] = 'Enter a valid link starting with http:// or https://';
} elseif ($showCredit && $creditUrl === '') {
    $errors['credit_url'] = 'Enter the link for Vetri IT Systems';
}

// Images: file field => setting key
$images = ['header_logo' => 'brand_header_logo', 'footer_logo' => 'brand_footer_logo', 'favicon' => 'brand_favicon'];
foreach ($images as $field => $key) {
    $file = $_FILES[$field] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE && ($e = image_error($file, 2))) {
        $errors[$field] = $e;
    }
}
if ($errors) {
    json_fields_error($errors);
}

// ----- Save -----
$current = brand_settings();
foreach ($images as $field => $key) {
    $file = $_FILES[$field] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        delete_media($current[$field]);
        set_setting($key, save_image($file, 'brand'));
    } elseif (!empty($_POST["remove_$field"])) {
        delete_media($current[$field]);
        set_setting($key, null);
    }
}
set_setting('brand_site_name', $name);
set_setting('brand_show_credit', $showCredit ? '1' : '0');
set_setting('brand_credit_url', $creditUrl);

log_message("Saved brand settings by #{$me['id']}");
json_success(['brand' => brand_settings()]);

<?php
// About Us page > Who we are.
// POST /api/admin/about_who.php (form data): data = JSON, image (file, optional), remove_image (1)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/about.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['POST']);
$me = require_permission('about', 'edit');

if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}
$in = json_decode((string) ($_POST['data'] ?? ''), true);
if (!is_array($in)) {
    json_error('Invalid request');
}

$str = fn($k) => trim(str_replace("\r", '', (string) ($in[$k] ?? '')));
$cfg = ['show' => !empty($in['show']), 'show_button' => !empty($in['show_button'])];
foreach (['eyebrow', 'heading', 'text', 'button_text', 'button_link', 'md_title', 'md_name', 'md_description', 'md_address', 'md_phone', 'md_email'] as $k) {
    $cfg[$k] = $str($k);
}

// field => [max length, required]
$rules = ['eyebrow' => [40, false], 'heading' => [120, true], 'text' => [2000, true], 'md_title' => [60, false],
          'md_name' => [100, false], 'md_description' => [400, false], 'md_address' => [250, false], 'md_phone' => [30, false], 'md_email' => [150, false]];
$errors = [];
foreach ($rules as $k => [$max, $req]) {
    if ($req && $cfg[$k] === '') $errors[$k] = 'This field is required';
    elseif (mb_strlen($cfg[$k]) > $max) $errors[$k] = "Keep this to $max characters or less";
}
if ($cfg['md_email'] !== '' && !isset($errors['md_email']) && !filter_var($cfg['md_email'], FILTER_VALIDATE_EMAIL)) {
    $errors['md_email'] = 'Enter a valid email address';
}
if ($cfg['show_button']) {
    if ($cfg['button_text'] === '') $errors['button_text'] = 'Enter the button text';
    elseif (mb_strlen($cfg['button_text']) > 40) $errors['button_text'] = 'Keep this to 40 characters or less';
    $l = $cfg['button_link'];
    if ($l === '') $errors['button_link'] = 'Enter the link';
    elseif (strlen($l) > 255 || !(preg_match('#^/(?!/)\S*$#', $l) || (preg_match('#^https?://#i', $l) && filter_var($l, FILTER_VALIDATE_URL)))) {
        $errors['button_link'] = 'Use a link like /#contact or https://example.com';
    }
}

$file = $_FILES['image'] ?? null;
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE && ($e = image_error($file, 4))) {
    $errors['image'] = $e;
}
if ($errors) {
    json_fields_error($errors);
}

$current = about_who_settings();
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    delete_media($current['image']);
    set_setting('about_who_image', save_image($file, 'about'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current['image']);
    set_setting('about_who_image', null);
}
set_setting('about_who', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved about who-we-are section by #{$me['id']}");
json_success(['who' => about_who_settings()]);

<?php
// About Us page settings (sections).
// GET  /api/admin/about.php -> all sections
// POST /api/admin/about.php (form data) -> save the hero. data = JSON, image (file, optional), remove_image (1)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/about.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('about', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['hero' => about_hero_settings(), 'who' => about_who_settings(), 'vision' => about_vision_settings(), 'values' => about_values_settings(), 'order' => about_order()]);
}

if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}
$in = json_decode((string) ($_POST['data'] ?? ''), true);
if (!is_array($in)) {
    json_error('Invalid request');
}

$str = fn($k) => trim((string) ($in[$k] ?? ''));
$cfg = [
    'show'        => !empty($in['show']),
    'eyebrow'     => $str('eyebrow'),
    'heading'     => str_replace("\r", '', $str('heading')),
    'highlight'   => $str('highlight'),
    'description' => $str('description'),
    'show_button' => !empty($in['show_button']),
    'button_text' => $str('button_text'),
    'button_link' => $str('button_link'),
];

$errors = [];
if (mb_strlen($cfg['eyebrow']) > 60) $errors['eyebrow'] = 'Keep this to 60 characters or less';
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
elseif (mb_strlen($cfg['heading']) > 120) $errors['heading'] = 'Keep this to 120 characters or less';
if (mb_strlen($cfg['highlight']) > 60) $errors['highlight'] = 'Keep this to 60 characters or less';
if ($cfg['description'] === '') $errors['description'] = 'Enter the description';
elseif (mb_strlen($cfg['description']) > 300) $errors['description'] = 'Keep this to 300 characters or less';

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

$current = about_hero_settings();
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    delete_media($current['image']);
    set_setting('about_hero_image', save_image($file, 'about'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current['image']);
    set_setting('about_hero_image', null);
}
set_setting('about_hero', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved about page settings by #{$me['id']}");
json_success(['hero' => about_hero_settings()]);

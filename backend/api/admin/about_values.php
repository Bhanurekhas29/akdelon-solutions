<?php
// About Us page > Professional values + call-to-action banner.
// POST /api/admin/about_values.php (form data): data = JSON, image (file, optional), remove_image (1)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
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

$str = fn($k) => trim((string) ($in[$k] ?? ''));
$cfg = ['show' => !empty($in['show']), 'show_cta' => false]; // the banner here is off: the common Call to Action Banner is used instead
foreach (['eyebrow', 'heading', 'cta_icon', 'cta_title', 'cta_text', 'cta_button', 'cta_link'] as $k) {
    $cfg[$k] = $str($k);
}

$errors = [];
if (mb_strlen($cfg['eyebrow']) > 40) $errors['eyebrow'] = 'Keep this to 40 characters or less';
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
elseif (mb_strlen($cfg['heading']) > 80) $errors['heading'] = 'Keep this to 80 characters or less';

$given = is_array($in['items'] ?? null) ? array_values($in['items']) : [];
if (count($given) < 1 || count($given) > 8) {
    json_error('Add 1 to 8 values', 422);
}
$savedIcons = array_filter(array_column(about_values_settings()['items'], 'icon_image'));
$icons = icon_inputs($given, 'item_icon', $savedIcons, 'items', $errors);
$items = [];
foreach ($given as $i => $it) {
    $icon  = (string) ($it['icon'] ?? '');
    $title = trim((string) ($it['title'] ?? ''));
    $text  = trim((string) ($it['text'] ?? ''));
    if (!in_array($icon, STAT_ICONS, true)) $errors["items.$i.icon"] = 'Choose an icon';
    if ($title === '') $errors["items.$i.title"] = 'Enter the title';
    elseif (mb_strlen($title) > 40) $errors["items.$i.title"] = 'Keep this to 40 characters or less';
    if ($text === '') $errors["items.$i.text"] = 'Enter the text';
    elseif (mb_strlen($text) > 200) $errors["items.$i.text"] = 'Keep this to 200 characters or less';
    $items[] = ['icon' => $icon, 'title' => $title, 'text' => $text];
}

if ($cfg['show_cta']) {
    if (!in_array($cfg['cta_icon'], STAT_ICONS, true)) $errors['cta_icon'] = 'Choose an icon';
    if ($cfg['cta_title'] === '') $errors['cta_title'] = 'Enter the title';
    elseif (mb_strlen($cfg['cta_title']) > 80) $errors['cta_title'] = 'Keep this to 80 characters or less';
    if (mb_strlen($cfg['cta_text']) > 250) $errors['cta_text'] = 'Keep this to 250 characters or less';
    if ($cfg['cta_button'] === '') $errors['cta_button'] = 'Enter the button text';
    elseif (mb_strlen($cfg['cta_button']) > 40) $errors['cta_button'] = 'Keep this to 40 characters or less';
    $l = $cfg['cta_link'];
    if ($l === '') $errors['cta_link'] = 'Enter the link';
    elseif (strlen($l) > 255 || !(preg_match('#^/(?!/)\S*$#', $l) || (preg_match('#^https?://#i', $l) && filter_var($l, FILTER_VALIDATE_URL)))) {
        $errors['cta_link'] = 'Use a link like /#contact or https://example.com';
    }
}

$file = $_FILES['image'] ?? null;
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE && ($e = image_error($file, 4))) {
    $errors['image'] = $e;
}
if ($errors) {
    json_fields_error($errors);
}

foreach (icon_finish($icons, $savedIcons) as $i => $path) $items[$i]['icon_image'] = $path;
$cfg['items'] = $items;
$current = about_values_settings();
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    delete_media($current['image']);
    set_setting('about_values_image', save_image($file, 'about'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current['image']);
    set_setting('about_values_image', null);
}
set_setting('about_values', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved about values section by #{$me['id']}");
json_success(['values' => about_values_settings()]);

<?php
// About Us page > Vision & Mission.
// POST /api/admin/about_vision.php (form data): data = JSON { show, eyebrow, heading, items: [{icon,title,text}] },
//   image (file, optional), remove_image (1)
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
$cfg = ['show' => !empty($in['show']), 'eyebrow' => $str('eyebrow'), 'heading' => $str('heading')];

$errors = [];
if (mb_strlen($cfg['eyebrow']) > 40) $errors['eyebrow'] = 'Keep this to 40 characters or less';
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
elseif (mb_strlen($cfg['heading']) > 80) $errors['heading'] = 'Keep this to 80 characters or less';

$given = is_array($in['items'] ?? null) ? array_values($in['items']) : [];
if (count($given) < 1 || count($given) > 3) {
    json_error('Add 1 to 3 items', 422);
}
$savedIcons = array_filter(array_column(about_vision_settings()['items'], 'icon_image'));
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
    elseif (mb_strlen($text) > 300) $errors["items.$i.text"] = 'Keep this to 300 characters or less';
    $items[] = ['icon' => $icon, 'title' => $title, 'text' => $text];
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
$current = about_vision_settings();
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    delete_media($current['image']);
    set_setting('about_vision_image', save_image($file, 'about'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current['image']);
    set_setting('about_vision_image', null);
}
set_setting('about_vision', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved about vision section by #{$me['id']}");
json_success(['vision' => about_vision_settings()]);

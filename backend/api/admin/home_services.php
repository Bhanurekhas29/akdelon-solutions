<?php
// Home page > Service portfolio section.
// POST /api/admin/home_services.php (form data)
//   data = JSON { show, eyebrow, heading, subtitle, items: [{title, description, icon, link, image}] }
//   image_<n> (file) = new picture for card n. "image" in the JSON is the saved path to keep ('' = none).
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['POST']);
$me = require_permission('home', 'edit');

if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}
$in = json_decode((string) ($_POST['data'] ?? ''), true);
if (!is_array($in)) {
    json_error('Invalid request');
}

$str = fn($k) => trim((string) ($in[$k] ?? ''));
$cfg = ['show' => !empty($in['show']), 'eyebrow' => $str('eyebrow'), 'heading' => $str('heading'), 'subtitle' => $str('subtitle')];

$errors = [];
if (mb_strlen($cfg['eyebrow']) > 40) $errors['eyebrow'] = 'Keep this to 40 characters or less';
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
elseif (mb_strlen($cfg['heading']) > 100) $errors['heading'] = 'Keep this to 100 characters or less';
if (mb_strlen($cfg['subtitle']) > 200) $errors['subtitle'] = 'Keep this to 200 characters or less';

$given = is_array($in['items'] ?? null) ? array_values($in['items']) : [];
if (count($given) < 1 || count($given) > 8) {
    json_error('Add 1 to 8 cards', 422);
}

// Pictures already saved. Only these paths may be kept (nothing else is trusted).
$saved = array_filter(array_column(services_settings()['items'], 'image'));

$savedIcons = array_filter(array_column(services_settings()['items'], 'icon_image'));
$icons = icon_inputs($given, 'icon', $savedIcons, 'items', $errors);

$items = [];
foreach ($given as $i => $it) {
    $title = trim((string) ($it['title'] ?? ''));
    $desc  = trim((string) ($it['description'] ?? ''));
    $icon  = (string) ($it['icon'] ?? '');
    $link  = trim((string) ($it['link'] ?? ''));
    $keep  = (string) ($it['image'] ?? '');

    if ($title === '') $errors["items.$i.title"] = 'Enter the card title';
    elseif (mb_strlen($title) > 60) $errors["items.$i.title"] = 'Keep this to 60 characters or less';
    if ($desc === '') $errors["items.$i.description"] = 'Enter the short description';
    elseif (mb_strlen($desc) > 120) $errors["items.$i.description"] = 'Keep this to 120 characters or less';
    if (!in_array($icon, STAT_ICONS, true)) $errors["items.$i.icon"] = 'Choose an icon';
    if ($link !== '' && (strlen($link) > 255 || !(preg_match('#^/(?!/)\S*$#', $link) || (preg_match('#^https?://#i', $link) && filter_var($link, FILTER_VALIDATE_URL))))) {
        $errors["items.$i.link"] = 'Use a link like /services or https://example.com';
    }

    $file = $_FILES["image_$i"] ?? null;
    $hasFile = $file && $file['error'] !== UPLOAD_ERR_NO_FILE;
    if ($hasFile && ($e = image_error($file, 3))) $errors["items.$i.image"] = $e;

    $items[] = ['title' => $title, 'description' => $desc, 'icon' => $icon, 'link' => $link,
                'image' => in_array($keep, $saved, true) ? $keep : null, '_file' => $hasFile ? $file : null];
}
if ($errors) {
    json_fields_error($errors);
}

// Save new pictures, then drop the old ones nobody uses any more
foreach ($items as &$it) {
    if ($it['_file']) {
        $it['image'] = save_image($it['_file'], 'home');
    }
    unset($it['_file']);
}
unset($it);
$kept = array_filter(array_column($items, 'image'));
foreach ($saved as $old) {
    if (!in_array($old, $kept, true)) delete_media($old);
}

foreach (icon_finish($icons, $savedIcons) as $i => $path) $items[$i]['icon_image'] = $path;
$cfg['items'] = $items;
set_setting('home_services', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved home service portfolio by #{$me['id']}");
json_success(['services' => services_settings()]);

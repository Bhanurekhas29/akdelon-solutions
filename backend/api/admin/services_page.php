<?php
// Services page settings (sections).
// GET  /api/admin/services_page.php -> all sections
// POST /api/admin/services_page.php (form data) -> save the hero. data = JSON, image (file, optional), remove_image (1)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
require_once __DIR__ . '/../../helpers/services_page.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('services', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['hero' => svc_hero_settings(), 'details' => svc_details_settings(), 'order' => svc_order()]);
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
    'show_stats'  => !empty($in['show_stats']),
];

$errors = [];
if (mb_strlen($cfg['eyebrow']) > 60) $errors['eyebrow'] = 'Keep this to 60 characters or less';
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
elseif (mb_strlen($cfg['heading']) > 120) $errors['heading'] = 'Keep this to 120 characters or less';
if (mb_strlen($cfg['highlight']) > 60) $errors['highlight'] = 'Keep this to 60 characters or less';
if ($cfg['description'] === '') $errors['description'] = 'Enter the description';
elseif (mb_strlen($cfg['description']) > 450) $errors['description'] = 'Keep this to 450 characters or less';

if ($cfg['show_button']) {
    if ($cfg['button_text'] === '') $errors['button_text'] = 'Enter the button text';
    elseif (mb_strlen($cfg['button_text']) > 40) $errors['button_text'] = 'Keep this to 40 characters or less';
    $l = $cfg['button_link'];
    if ($l === '') $errors['button_link'] = 'Enter the link';
    elseif (strlen($l) > 255 || !(preg_match('#^/(?!/)\S*$#', $l) || (preg_match('#^https?://#i', $l) && filter_var($l, FILTER_VALIDATE_URL)))) {
        $errors['button_link'] = 'Use a link like /#contact or https://example.com';
    }
}

// Highlights row under the button (up to 4)
$stats = [];
$given = is_array($in['stats'] ?? null) ? array_values($in['stats']) : [];
if (count($given) > 4) {
    json_error('Add up to 4 highlights', 422);
}
$savedIcons = array_filter(array_column(svc_hero_settings()['stats'], 'icon_image'));
$icons = icon_inputs($given, 'stat_icon', $savedIcons, 'stats', $errors);
foreach ($given as $i => $s) {
    $icon  = (string) ($s['icon'] ?? '');
    $value = trim((string) ($s['value'] ?? ''));
    $label = trim((string) ($s['label'] ?? ''));
    if (!in_array($icon, STAT_ICONS, true)) $errors["stats.$i.icon"] = 'Choose an icon';
    if ($value === '') $errors["stats.$i.value"] = 'Enter the number';
    elseif (mb_strlen($value) > 12) $errors["stats.$i.value"] = 'Keep this to 12 characters or less';
    if ($label === '') $errors["stats.$i.label"] = 'Enter the label';
    elseif (mb_strlen($label) > 40) $errors["stats.$i.label"] = 'Keep this to 40 characters or less';
    $stats[] = ['icon' => $icon, 'value' => $value, 'label' => $label];
}
$cfg['stats'] = $stats;

$file = $_FILES['image'] ?? null;
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE && ($e = image_error($file, 4))) {
    $errors['image'] = $e;
}
if ($errors) {
    json_fields_error($errors);
}

foreach (icon_finish($icons, $savedIcons) as $i => $path) $stats[$i]['icon_image'] = $path;
$cfg['stats'] = $stats;
$current = svc_hero_settings();
if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    delete_media($current['image']);
    set_setting('services_hero_image', save_image($file, 'services'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current['image']);
    set_setting('services_hero_image', null);
}
set_setting('services_hero', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved services page settings by #{$me['id']}");
json_success(['hero' => svc_hero_settings()]);

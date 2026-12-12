<?php
// Home page > Business engagement model.
// POST /api/admin/home_engagement.php (form data)
//   data = JSON { show, eyebrow, heading, subtitle, steps: [{icon,title,description,icon_image}] }
//   step_icon_<n> (file) = own icon picture for step n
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
$cfg = ['show' => !empty($in['show']), 'eyebrow' => $str('eyebrow'), 'heading' => str_replace("\r", '', $str('heading')), 'subtitle' => $str('subtitle')];

$errors = [];
foreach (['eyebrow' => 60, 'heading' => 120, 'subtitle' => 300] as $k => $m) {
    if (mb_strlen($cfg[$k]) > $m) $errors[$k] = "Keep this to $m characters or less";
}
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';

$given = is_array($in['steps'] ?? null) ? array_values($in['steps']) : [];
if (count($given) < 1 || count($given) > 8) {
    json_error('Add 1 to 8 steps', 422);
}
$savedIcons = array_filter(array_column(engagement_settings()['steps'], 'icon_image'));
$icons = icon_inputs($given, 'step_icon', $savedIcons, 'steps', $errors);
$steps = [];
foreach ($given as $i => $s) {
    $icon  = (string) ($s['icon'] ?? '');
    $title = trim((string) ($s['title'] ?? ''));
    $desc  = trim((string) ($s['description'] ?? ''));
    if (!in_array($icon, STAT_ICONS, true)) $errors["steps.$i.icon"] = 'Choose an icon';
    if ($title === '') $errors["steps.$i.title"] = 'Enter the title';
    elseif (mb_strlen($title) > 60) $errors["steps.$i.title"] = 'Keep this to 60 characters or less';
    if ($desc === '') $errors["steps.$i.description"] = 'Enter the description';
    elseif (mb_strlen($desc) > 200) $errors["steps.$i.description"] = 'Keep this to 200 characters or less';
    $steps[] = ['icon' => $icon, 'title' => $title, 'description' => $desc];
}
if ($errors) {
    json_fields_error($errors);
}

foreach (icon_finish($icons, $savedIcons) as $i => $path) $steps[$i]['icon_image'] = $path;
$cfg['steps'] = $steps;
set_setting('home_engagement', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved home engagement section by #{$me['id']}");
json_success(['engagement' => engagement_settings()]);

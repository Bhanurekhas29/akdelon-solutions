<?php
// Home page > The Akdelon advantage (why choose us list + industries cards).
// POST /api/admin/home_advantage.php (form data)
//   data = JSON { show, eyebrow, heading, intro, features: [{icon,title,description}],
//                 ind_eyebrow, ind_heading, ind_subtitle, industries: [{title,icon,link,image}] }
//   image_<n> (file) = new picture for industry n. "image" in the JSON is the saved path to keep ('' = none).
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
$cfg = [
    'show' => !empty($in['show']), 'eyebrow' => $str('eyebrow'), 'heading' => str_replace("\r", '', $str('heading')), 'intro' => $str('intro'),
    'ind_eyebrow' => $str('ind_eyebrow'), 'ind_heading' => $str('ind_heading'), 'ind_subtitle' => $str('ind_subtitle'),
];

$errors = [];
$limit = ['eyebrow' => 40, 'heading' => 100, 'intro' => 300, 'ind_eyebrow' => 40, 'ind_heading' => 100, 'ind_subtitle' => 250];
foreach ($limit as $k => $m) {
    if (mb_strlen($cfg[$k]) > $m) $errors[$k] = "Keep this to $m characters or less";
}
if ($cfg['heading'] === '') $errors['heading'] = 'Enter the heading';
if ($cfg['ind_heading'] === '') $errors['ind_heading'] = 'Enter the heading';

$linkOk = fn(string $l) => $l === '' || (strlen($l) <= 255 && (preg_match('#^/(?!/)\S*$#', $l) || (preg_match('#^https?://#i', $l) && filter_var($l, FILTER_VALIDATE_URL))));

// Why-choose-us list
$features = [];
$savedFeat = array_filter(array_column(advantage_settings()['features'], 'icon_image'));
$savedInd  = array_filter(array_column(advantage_settings()['industries'], 'icon_image'));
$given = is_array($in['features'] ?? null) ? array_values($in['features']) : [];
if (count($given) < 1 || count($given) > 8) {
    json_error('Add 1 to 8 points', 422);
}
$featIcons = icon_inputs($given, 'feat_icon', $savedFeat, 'features', $errors);
foreach ($given as $i => $f) {
    $icon  = (string) ($f['icon'] ?? '');
    $title = trim((string) ($f['title'] ?? ''));
    $desc  = trim((string) ($f['description'] ?? ''));
    if (!in_array($icon, STAT_ICONS, true)) $errors["features.$i.icon"] = 'Choose an icon';
    if ($title === '') $errors["features.$i.title"] = 'Enter the title';
    elseif (mb_strlen($title) > 60) $errors["features.$i.title"] = 'Keep this to 60 characters or less';
    if ($desc === '') $errors["features.$i.description"] = 'Enter the description';
    elseif (mb_strlen($desc) > 120) $errors["features.$i.description"] = 'Keep this to 120 characters or less';
    $features[] = ['icon' => $icon, 'title' => $title, 'description' => $desc];
}

// Industry cards. Only pictures already saved can be kept.
$saved = array_filter(array_column(advantage_settings()['industries'], 'image'));
$industries = [];
$given = is_array($in['industries'] ?? null) ? array_values($in['industries']) : [];
if (count($given) < 1 || count($given) > 12) {
    json_error('Add 1 to 12 industries', 422);
}
$indIcons = icon_inputs($given, 'ind_icon', $savedInd, 'industries', $errors);
foreach ($given as $i => $it) {
    $title = trim((string) ($it['title'] ?? ''));
    $icon  = (string) ($it['icon'] ?? '');
    $link  = trim((string) ($it['link'] ?? ''));
    $keep  = (string) ($it['image'] ?? '');

    if ($title === '') $errors["industries.$i.title"] = 'Enter the industry name';
    elseif (mb_strlen($title) > 60) $errors["industries.$i.title"] = 'Keep this to 60 characters or less';
    if (!in_array($icon, STAT_ICONS, true)) $errors["industries.$i.icon"] = 'Choose an icon';
    if (!$linkOk($link)) $errors["industries.$i.link"] = 'Use a link like /services or https://example.com';

    $file = $_FILES["image_$i"] ?? null;
    $hasFile = $file && $file['error'] !== UPLOAD_ERR_NO_FILE;
    if ($hasFile && ($e = image_error($file, 3))) $errors["industries.$i.image"] = $e;

    $industries[] = ['title' => $title, 'icon' => $icon, 'link' => $link,
                     'image' => in_array($keep, $saved, true) ? $keep : null, '_file' => $hasFile ? $file : null];
}
if ($errors) {
    json_fields_error($errors);
}

foreach ($industries as &$it) {
    if ($it['_file']) $it['image'] = save_image($it['_file'], 'home');
    unset($it['_file']);
}
unset($it);
$kept = array_filter(array_column($industries, 'image'));
foreach ($saved as $old) {
    if (!in_array($old, $kept, true)) delete_media($old);
}

foreach (icon_finish($featIcons, $savedFeat) as $i => $path) $features[$i]['icon_image'] = $path;
foreach (icon_finish($indIcons, $savedInd) as $i => $path) $industries[$i]['icon_image'] = $path;
$cfg['features']   = $features;
$cfg['industries'] = $industries;
set_setting('home_advantage', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

log_message("Saved home advantage section by #{$me['id']}");
json_success(['advantage' => advantage_settings()]);

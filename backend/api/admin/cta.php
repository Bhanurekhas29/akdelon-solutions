<?php
// Pages > Call to Action banner.
// GET  /api/admin/cta.php -> current values
// POST /api/admin/cta.php (form data) data = JSON { icon, icon_image, heading, text, button, link, pages: {home, about, services} }
//   cta_icon_0 (file) = own icon picture
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
require_once __DIR__ . '/../../helpers/cta.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['GET', 'POST']);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    require_permission('cta', 'view');
    json_success(['cta' => cta_settings()]);
}

$me = require_permission('cta', 'edit');
if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}
$in = json_decode((string) ($_POST['data'] ?? ''), true);
if (!is_array($in)) {
    json_error('Invalid request');
}
$clean = fn($v) => trim(str_replace("\r", '', (string) $v));

$cfg = [
    'icon'    => (string) ($in['icon'] ?? ''),
    'heading' => $clean($in['heading'] ?? ''),
    'text'    => $clean($in['text'] ?? ''),
    'button'  => $clean($in['button'] ?? ''),
    'link'    => $clean($in['link'] ?? ''),
    'pages'   => [],
];
$errors = [];
$savedIcons = array_filter([cta_settings()['icon_image'] ?? null]);
$icons = icon_inputs([$in], 'cta_icon', $savedIcons, 'icon_image_wrap', $errors);
if (isset($errors['icon_image_wrap.0.icon_image'])) { $errors['icon_image'] = $errors['icon_image_wrap.0.icon_image']; unset($errors['icon_image_wrap.0.icon_image']); }
if (!in_array($cfg['icon'], STAT_ICONS, true)) $errors['icon'] = 'Choose an icon';
if ($cfg['heading'] === '') $errors['heading'] = 'This field is required';
elseif (mb_strlen($cfg['heading']) > 80) $errors['heading'] = 'Keep this to 80 characters or less';
if (mb_strlen($cfg['text']) > 200) $errors['text'] = 'Keep this to 200 characters or less';
if ($cfg['button'] === '') $errors['button'] = 'This field is required';
elseif (mb_strlen($cfg['button']) > 30) $errors['button'] = 'Keep this to 30 characters or less';
// A page of this website (/..., /#contact) or a full web address
if ($cfg['link'] === '') $errors['link'] = 'This field is required';
elseif (mb_strlen($cfg['link']) > 250 || !preg_match('#^(/[^\s]*|https?://[^\s]+)$#i', $cfg['link'])) {
    $errors['link'] = 'Enter a page like /#contact or a full address starting with https://';
}
foreach (array_keys(CTA_PAGES) as $p) {
    $cfg['pages'][$p] = !empty($in['pages'][$p]);
}
if ($errors) {
    json_fields_error($errors);
}

$cfg['icon_image'] = icon_finish($icons, $savedIcons)[0];
set_setting('cta_banner', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved call to action banner by #{$me['id']}");
json_success(['cta' => cta_settings()]);

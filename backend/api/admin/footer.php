<?php
// Website footer settings.
// GET  /api/admin/footer.php -> current values
// POST /api/admin/footer.php  JSON -> save
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/footer.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('footer', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['footer' => footer_settings()]);
}

$in  = json_input();
$str = fn($k) => trim((string) ($in[$k] ?? ''));

$cfg = [
    'tagline'        => $str('tagline'),
    'nav_title'      => $str('nav_title'),
    'services_title' => $str('services_title'),
    'office_title'   => $str('office_title'),
    'leader'         => $str('leader'),
    'phone'          => $str('phone'),
    'email'          => strtolower($str('email')),
    'address'        => str_replace("\r", '', $str('address')),
    'copyright'      => $str('copyright'),
    'bottom_tagline' => $str('bottom_tagline'),
];

$errors = [];
$max = ['tagline' => 80, 'nav_title' => 40, 'services_title' => 40, 'office_title' => 40, 'leader' => 100, 'phone' => 30, 'email' => 150, 'address' => 250, 'copyright' => 150, 'bottom_tagline' => 100];
foreach ($max as $k => $m) {
    if (mb_strlen($cfg[$k]) > $m) $errors[$k] = "Keep this to $m characters or less";
}
foreach (['nav_title' => 'Enter the heading', 'services_title' => 'Enter the heading', 'office_title' => 'Enter the heading', 'copyright' => 'Enter the copyright text'] as $k => $msg) {
    if ($cfg[$k] === '') $errors[$k] = $msg;
}
if ($cfg['phone'] !== '' && !preg_match('/^\+?[0-9][0-9 ()-]{6,28}$/', $cfg['phone'])) $errors['phone'] = 'Enter a valid phone number, e.g. +91 98765 43210';
if ($cfg['email'] !== '' && (!filter_var($cfg['email'], FILTER_VALIDATE_EMAIL) || !preg_match('/\.[a-z]{2,}$/i', $cfg['email']))) $errors['email'] = 'Enter a valid email address';

// Core services: a name, and an optional link (path on this website or a full web address)
$services = [];
$given = is_array($in['services'] ?? null) ? array_values($in['services']) : [];
if (count($given) > 8) {
    json_error('Add up to 8 services', 422);
}
foreach ($given as $i => $it) {
    $label = trim((string) ($it['label'] ?? ''));
    $link  = trim((string) ($it['link'] ?? ''));
    if ($label === '') $errors["services.$i.label"] = 'Enter the service name';
    elseif (mb_strlen($label) > 60) $errors["services.$i.label"] = 'Keep this to 60 characters or less';
    if ($link !== '' && (strlen($link) > 255 || !(preg_match('#^/(?!/)\S*$#', $link) || (preg_match('#^https?://#i', $link) && filter_var($link, FILTER_VALIDATE_URL))))) {
        $errors["services.$i.link"] = 'Use a link like /services or https://example.com';
    }
    $services[] = ['label' => $label, 'link' => $link];
}

// Social links: network, link and on/off. A row without a link is kept but not shown on the website.
$social = [];
$given = is_array($in['social'] ?? null) ? array_values($in['social']) : [];
if (count($given) > 10) {
    json_error('Add up to 10 social links', 422);
}
foreach ($given as $i => $it) {
    $network = (string) ($it['network'] ?? '');
    $url     = trim((string) ($it['url'] ?? ''));
    if (!in_array($network, SOCIAL_NETWORKS, true)) $errors["social.$i.network"] = 'Choose a network';
    if ($url !== '' && (strlen($url) > 255 || !preg_match('#^https?://#i', $url) || !filter_var($url, FILTER_VALIDATE_URL))) {
        $errors["social.$i.url"] = 'Use a full link like https://instagram.com/yourpage';
    }
    $social[] = ['network' => $network, 'url' => $url, 'enabled' => !empty($it['enabled'])];
}

if ($errors) {
    json_fields_error($errors);
}

$cfg['services'] = $services;
$cfg['social']   = $social;
set_setting('footer_config', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved footer settings by #{$me['id']}");
json_success(['footer' => footer_settings()]);

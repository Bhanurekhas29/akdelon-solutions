<?php
// Home page > Contact section (enquiry form text, contact details, map).
// POST /api/admin/home_contact.php  JSON with the fields of contact_defaults()
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';

api_start(['POST']);
$me = require_permission('home', 'edit');

$in = json_input();
$clean = fn($v) => trim(str_replace("\r", '', (string) $v));

// field => [max length, required]
$rules = [
    'eyebrow' => [40, false], 'heading' => [100, true], 'subtitle' => [400, false],
    'form_heading' => [120, true], 'form_text' => [250, false], 'badge_title' => [40, false], 'badge_text' => [60, false],
    'comment_hint' => [120, false], 'info_heading' => [40, false], 'address' => [250, true], 'phone' => [30, true],
    'email' => [150, true], 'hours' => [150, false], 'md_title' => [60, false], 'md_name' => [100, false],
    'md_email' => [150, false], 'map_query' => [250, false],
];
$cfg = ['show' => !empty($in['show'])];
$errors = [];
foreach ($rules as $k => [$max, $req]) {
    $cfg[$k] = $clean($in[$k] ?? '');
    if ($req && $cfg[$k] === '') $errors[$k] = 'This field is required';
    elseif (mb_strlen($cfg[$k]) > $max) $errors[$k] = "Keep this to $max characters or less";
}
foreach (['email', 'md_email'] as $k) {
    if ($cfg[$k] !== '' && !isset($errors[$k]) && !filter_var($cfg[$k], FILTER_VALIDATE_EMAIL)) $errors[$k] = 'Enter a valid email address';
}

// Service names: shown as ticks and as the options in the form
$services = [];
foreach (is_array($in['services'] ?? null) ? $in['services'] : [] as $s) {
    $s = trim((string) $s);
    if ($s !== '') $services[] = $s;
}
if (count($services) < 1 || count($services) > 12) $errors['services'] = 'Add 1 to 12 services';
foreach ($services as $s) {
    if (mb_strlen($s) > 60) { $errors['services'] = 'Keep each service to 60 characters or less'; break; }
}
if ($errors) {
    json_fields_error($errors);
}

$cfg['services'] = $services;
set_setting('home_contact', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved home contact section by #{$me['id']}");
json_success(['contact' => contact_settings()]);

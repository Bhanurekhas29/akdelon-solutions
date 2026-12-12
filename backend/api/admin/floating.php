<?php
// Pages > Floating Icons (WhatsApp, call, email).
// GET  /api/admin/floating.php -> current values
// POST /api/admin/floating.php  JSON { show, position, whatsapp:{enabled,number,intro}, call:{enabled,number}, email:{enabled,address} }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/floating.php';

api_start(['GET', 'POST']);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    require_permission('floating', 'view');
    json_success(['floating' => floating_settings()]);
}

$me = require_permission('floating', 'edit');
$in = json_input();
$clean = fn($v) => trim(str_replace("\r", '', (string) $v));

$cfg = [
    'show'     => !empty($in['show']),
    'position' => ($in['position'] ?? '') === 'left' ? 'left' : 'right',
    'whatsapp' => ['enabled' => !empty($in['whatsapp']['enabled']), 'number' => $clean($in['whatsapp']['number'] ?? ''), 'intro' => $clean($in['whatsapp']['intro'] ?? '')],
    'call'     => ['enabled' => !empty($in['call']['enabled']), 'number' => $clean($in['call']['number'] ?? '')],
    'email'    => ['enabled' => !empty($in['email']['enabled']), 'address' => strtolower($clean($in['email']['address'] ?? ''))],
];

$errors = [];
// Numbers: digits with an optional + at the start, spaces and dashes. 10 to 15 digits, country code included.
$phone = function (string $key, string $v, bool $on) use (&$errors) {
    if ($v === '') {
        if ($on) $errors[$key] = 'Enter the number';
        return;
    }
    $digits = preg_replace('/\D/', '', $v);
    if (!preg_match('/^\+?[0-9][0-9 \-]*$/', $v) || strlen($digits) < 10 || strlen($digits) > 15) {
        $errors[$key] = 'Enter a valid number with the country code, e.g. +91 95140 82675';
    }
};
$phone('whatsapp.number', $cfg['whatsapp']['number'], $cfg['whatsapp']['enabled']);
$phone('call.number', $cfg['call']['number'], $cfg['call']['enabled']);
if (mb_strlen($cfg['whatsapp']['intro']) > 300) $errors['whatsapp.intro'] = 'Keep this to 300 characters or less';

$mail = $cfg['email']['address'];
if ($mail === '') {
    if ($cfg['email']['enabled']) $errors['email.address'] = 'Enter the email address';
} elseif (!filter_var($mail, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[a-z]{2,}$/', $mail) || strlen($mail) > 150) {
    $errors['email.address'] = 'Enter a valid email address';
}
if ($errors) {
    json_fields_error($errors);
}

set_setting('floating_icons', json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved floating icons by #{$me['id']}");
json_success(['floating' => floating_settings()]);

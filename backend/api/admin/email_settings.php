<?php
// Email (SMTP) settings for Gmail, Hostinger or any other mail server.
// GET  /api/admin/email_settings.php -> current values (the password is never returned)
// POST /api/admin/email_settings.php  JSON -> save. An empty password keeps the saved one.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('email', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['email' => email_settings()]);
}

$in = json_input();
$str = fn($k) => trim((string) ($in[$k] ?? ''));

$enabled    = !empty($in['enabled']);
$provider   = $str('provider');
$host       = $str('host');
$port       = (int) ($in['port'] ?? 0);
$encryption = $str('encryption');
$username   = $str('username');
$password   = (string) ($in['password'] ?? '');
$fromEmail  = strtolower($str('from_email'));
$fromName   = $str('from_name');
$replyTo    = strtolower($str('reply_to'));
$notifyTo   = strtolower($str('notify_to'));

$saved  = email_settings();
$errors = [];

if (!in_array($provider, ['gmail', 'hostinger', 'custom'], true)) $errors['provider'] = 'Choose a mail provider';
if (!in_array($encryption, ['tls', 'ssl', 'none'], true)) $errors['encryption'] = 'Choose an encryption type';

if ($host !== '' && !preg_match('/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i', $host)) $errors['host'] = 'Enter a valid server name, e.g. smtp.gmail.com';
if ($port !== 0 && ($port < 1 || $port > 65535)) $errors['port'] = 'Enter a port between 1 and 65535';
if (strlen($username) > 150) $errors['username'] = 'Keep this to 150 characters or less';
// Gmail and Hostinger log in with a full email address
elseif ($username !== '' && $provider !== 'custom' && !filter_var($username, FILTER_VALIDATE_EMAIL)) $errors['username'] = 'Enter a valid email ID';
if (strlen($password) > 200) $errors['password'] = 'Password is too long';

$emailOk = fn($v) => filter_var($v, FILTER_VALIDATE_EMAIL) && preg_match('/\.[a-z]{2,}$/i', $v) && strlen($v) <= 150;
if ($fromEmail !== '' && !$emailOk($fromEmail)) $errors['from_email'] = 'Enter a valid email address';
if ($replyTo !== '' && !$emailOk($replyTo)) $errors['reply_to'] = 'Enter a valid email address';
if ($notifyTo !== '' && !$emailOk($notifyTo)) $errors['notify_to'] = 'Enter a valid email address';
if (mb_strlen($fromName) > 100) $errors['from_name'] = 'Keep this to 100 characters or less';

// Everything needed to send must be filled in before it can be switched on
if ($enabled) {
    if ($host === '') $errors['host'] ??= 'Enter the mail server';
    if ($port === 0) $errors['port'] ??= 'Enter the port';
    if ($username === '') $errors['username'] ??= 'Enter the email ID';
    if ($password === '' && !$saved['has_password']) $errors['password'] ??= 'Enter the password';
    if ($fromEmail === '') $errors['from_email'] ??= 'Enter the from email';
    if ($fromName === '') $errors['from_name'] ??= 'Enter the from name';
}

if ($errors) {
    json_fields_error($errors);
}

foreach (['enabled' => $enabled ? '1' : '0', 'provider' => $provider, 'host' => $host, 'port' => (string) $port, 'encryption' => $encryption,
          'username' => $username, 'from_email' => $fromEmail, 'from_name' => $fromName, 'reply_to' => $replyTo, 'notify_to' => $notifyTo] as $k => $v) {
    set_setting("email_$k", $v);
}
if ($password !== '') {
    set_setting('email_password', secret_encrypt($password));
}

log_message("Saved email settings by #{$me['id']}");
json_success(['email' => email_settings()]);

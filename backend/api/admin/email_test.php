<?php
// POST /api/admin/email_test.php  { to }  -> sends a test email using the SAVED email settings
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/mailer.php';

api_start(['POST']);
$me = require_permission('email', 'edit');

$to = strtolower(trim((string) (json_input()['to'] ?? '')));
if ($to === '') {
    json_fields_error(['to' => 'Enter the email address to send the test to']);
}
if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[a-z]{2,}$/i', $to) || strlen($to) > 150) {
    json_fields_error(['to' => 'Enter a valid email address']);
}

$cfg = email_config();
foreach (['host' => 'mail server', 'port' => 'port', 'username' => 'email ID', 'password' => 'password', 'from_email' => 'from email'] as $k => $label) {
    if (empty($cfg[$k])) {
        json_error("Save the $label first, then send the test", 422);
    }
}

$site = brand_settings()['site_name'];
$html = '<p>Hello,</p><p>This is a test email from the <strong>' . htmlspecialchars($site) . '</strong> admin panel.</p>'
      . '<p>If you can read this, your email settings are working.</p>';

if ($error = send_mail($cfg, $to, "Test email from $site", $html)) {
    log_message("Test email failed by #{$me['id']}: $error");
    json_error('Could not send: ' . $error, 502);
}

log_message("Test email sent to $to by #{$me['id']}");
json_success(['sent_to' => $to]);

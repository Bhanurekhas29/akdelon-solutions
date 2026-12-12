<?php
// POST /api/admin/forgot_password.php  { login }
// Creates a reset link valid for 1 hour.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';

api_start(['POST']);

$login = trim(json_input()['login'] ?? '');
if ($login === '') {
    json_error('Please enter your username or email');
}

$stmt = db()->prepare("SELECT id, email FROM users WHERE (email = ? OR username = ?) AND status = 'active' LIMIT 1");
$stmt->execute([$login, $login]);
$admin = $stmt->fetch();

$response = ['message' => 'If this account exists, a reset link has been sent to its email.'];

if ($admin) {
    // Random token; only its hash is saved
    $token = bin2hex(random_bytes(32));
    db()->prepare('DELETE FROM password_resets WHERE admin_id = ?')->execute([$admin['id']]);
    db()->prepare('INSERT INTO password_resets (admin_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))')
        ->execute([$admin['id'], hash('sha256', $token)]);

    $link = FRONTEND_ORIGIN . '/admin/reset-password?token=' . $token;
    log_message("Password reset link for {$admin['email']}: $link");

    // Send email (works once a mail server is set up)
    @mail($admin['email'], 'Reset your Akdelon admin password',
        "Click the link to set a new password (valid for 1 hour):\n\n$link\n");

    // Local development has no mail server, so show the link here
    if (APP_ENV === 'development') {
        $response['dev_reset_link'] = $link;
    }
}

// Same answer whether the account exists or not
json_success($response);


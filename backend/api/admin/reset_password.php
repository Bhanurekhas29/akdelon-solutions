<?php
// POST /api/admin/reset_password.php  { token, password }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';

api_start(['POST']);

$in       = json_input();
$token    = (string) ($in['token'] ?? '');
$password = (string) ($in['password'] ?? '');

if ($token === '') {
    json_error('Invalid reset link');
}
if (strlen($password) < 8) {
    json_error('Password must be at least 8 characters');
}

$stmt = db()->prepare('SELECT id, admin_id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > NOW() LIMIT 1');
$stmt->execute([hash('sha256', $token)]);
$reset = $stmt->fetch();

if (!$reset) {
    json_error('This reset link is invalid or has expired');
}

db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($password, PASSWORD_DEFAULT), $reset['admin_id']]);
db()->prepare('UPDATE password_resets SET used = 1 WHERE id = ?')->execute([$reset['id']]);

json_success(['message' => 'Password updated. You can now log in.']);


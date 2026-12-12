<?php
// POST /api/admin/change_password.php
// { current_password, new_password, confirm_password }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);
$admin = require_admin();

$in      = json_input();
$current = (string) ($in['current_password'] ?? '');
$new     = (string) ($in['new_password'] ?? '');
$confirm = (string) ($in['confirm_password'] ?? '');

// 1. Check each field
$errors = [];

if ($current === '') {
    $errors['current_password'] = 'Enter your current password';
}

if ($new === '') {
    $errors['new_password'] = 'Enter a new password';
} elseif (strlen($new) < 8) {
    $errors['new_password'] = 'Password must be at least 8 characters';
} elseif (strlen($new) > 72) {
    $errors['new_password'] = 'Password must be 72 characters or less';
} elseif ($new === $current) {
    $errors['new_password'] = 'New password must be different from the current one';
}

if ($confirm === '') {
    $errors['confirm_password'] = 'Confirm your new password';
} elseif ($confirm !== $new) {
    $errors['confirm_password'] = 'Passwords do not match';
}

if ($errors) {
    json_fields_error($errors);
}

// 2. Check the current password
$stmt = db()->prepare('SELECT password_hash FROM users WHERE id = ?');
$stmt->execute([$admin['id']]);
$hash = $stmt->fetchColumn();

if (!$hash || !password_verify($current, $hash)) {
    usleep(500000); // slow down guessing
    json_fields_error(['current_password' => 'Current password is incorrect']);
}

// 3. Save the new password
db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($new, PASSWORD_DEFAULT), $admin['id']]);

session_regenerate_id(true); // fresh session after a password change
log_message("Admin {$admin['id']} changed their password");

json_success(['message' => 'Password changed']);


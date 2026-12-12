<?php
// POST /api/admin/user_status.php  { id, status: "active" | "inactive" }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);
$me = require_permission('users', 'edit');

$in     = json_input();
$id     = (int) ($in['id'] ?? 0);
$status = $in['status'] ?? '';

if ($id < 1 || !in_array($status, ['active', 'inactive'], true)) {
    json_error('Invalid request');
}
if ($id === $me['id']) {
    json_error('You cannot change the status of your own account', 403);
}

$s = db()->prepare('SELECT id, is_super FROM users WHERE id = ?');
$s->execute([$id]);
$user = $s->fetch();
if (!$user) {
    json_error('User not found', 404);
}
if ($user['is_super'] && !$me['is_super']) {
    json_error('Only a Super Admin can change this user', 403);
}

db()->prepare('UPDATE users SET status = ? WHERE id = ?')->execute([$status, $id]);
json_success(['id' => $id, 'status' => $status]);

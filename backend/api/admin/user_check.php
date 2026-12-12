<?php
// GET /api/admin/user_check.php?field=username|email&value=...&id=3
// Tells the form if a username or email is still free ("id" = the user being edited).
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['GET']);
require_permission('users', 'view');

$field = $_GET['field'] ?? '';
$value = trim((string) ($_GET['value'] ?? ''));
$id    = (int) ($_GET['id'] ?? 0);

if (!in_array($field, ['username', 'email'], true) || $value === '') {
    json_error('Invalid request');
}

// $field is one of two fixed names above, so it is safe in the query
$stmt = db()->prepare("SELECT COUNT(*) FROM users WHERE $field = ? AND id <> ?");
$stmt->execute([$value, $id]);

json_success(['available' => !$stmt->fetchColumn()]);

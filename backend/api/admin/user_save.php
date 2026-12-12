<?php
// POST /api/admin/user_save.php   (form data)
// Fields: id (edit only), name, username, email, mobile, status, password,
//         confirm_password,
//         permissions (JSON, Super Admin only): { menu: { view, add, edit, delete } }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);

$id     = (int) ($_POST['id'] ?? 0);
$isEdit = $id > 0;
$me     = require_permission('users', $isEdit ? 'edit' : 'add');

// When editing, load the current user
$current = null;
if ($isEdit) {
    $s = db()->prepare('SELECT * FROM users WHERE id = ?');
    $s->execute([$id]);
    $current = $s->fetch();
    if (!$current) {
        json_error('User not found', 404);
    }
    // Only a Super Admin can change a Super Admin
    if ($current['is_super'] && !$me['is_super']) {
        json_error('Only a Super Admin can edit this user', 403);
    }
}
$targetIsSuper = $isEdit && $current['is_super'];

$name     = trim((string) ($_POST['name'] ?? ''));
$username = trim((string) ($_POST['username'] ?? ''));
$email    = strtolower(trim((string) ($_POST['email'] ?? ''))); // emails are saved in lower case
$mobile   = trim((string) ($_POST['mobile'] ?? ''));
$status   = (string) ($_POST['status'] ?? '');
$password = (string) ($_POST['password'] ?? '');
$confirm  = (string) ($_POST['confirm_password'] ?? '');

$errors = [];

// Full name
if ($name === '') $errors['name'] = 'Enter the full name';
elseif (mb_strlen($name) < 2 || mb_strlen($name) > 100) $errors['name'] = 'Name must be 2 to 100 characters';

// Username (unique)
if ($username === '') $errors['username'] = 'Enter a username';
elseif (!preg_match('/^[A-Za-z0-9._-]{3,30}$/', $username)) $errors['username'] = 'Use 3 to 30 letters, numbers, dots, dashes or underscores';
else {
    $s = db()->prepare('SELECT COUNT(*) FROM users WHERE username = ? AND id <> ?');
    $s->execute([$username, $id]);
    if ($s->fetchColumn()) $errors['username'] = 'This username is already taken';
}

// Email (unique)
if ($email === '') $errors['email'] = 'Enter an email address';
elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150 || !preg_match('/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i', $email) || strpos($email, '..') !== false) $errors['email'] = 'Enter a valid email address';
else {
    $s = db()->prepare('SELECT COUNT(*) FROM users WHERE email = ? AND id <> ?');
    $s->execute([$email, $id]);
    if ($s->fetchColumn()) $errors['email'] = 'This email is already in use';
}

// Mobile (optional)
if ($mobile !== '') {
    $digits = strlen(preg_replace('/\D/', '', $mobile));
    if (!preg_match('/^\+?[0-9 ()-]+$/', $mobile) || $digits < 10 || $digits > 15) {
        $errors['mobile'] = 'Enter a valid mobile number (10 to 15 digits)';
    }
}

// Status
if (!in_array($status, ['active', 'inactive'], true)) $errors['status'] = 'Select a status';
elseif ($status === 'inactive' && $id === $me['id']) $errors['status'] = 'You cannot deactivate your own account';

// Password: needed when adding, blank on edit keeps the old one
if (!$isEdit || $password !== '' || $confirm !== '') {
    if ($password === '') $errors['password'] = 'Enter a password';
    elseif (strlen($password) < 8) $errors['password'] = 'Password must be at least 8 characters';
    elseif (strlen($password) > 72) $errors['password'] = 'Password must be 72 characters or less';

    if ($confirm === '') $errors['confirm_password'] = 'Confirm the password';
    elseif ($password !== $confirm) $errors['confirm_password'] = 'Passwords do not match';
}

// Page access: only a Super Admin sets it, and never for a Super Admin account
$menus     = require __DIR__ . '/../../config/menus.php';
$flags     = null;
$canGrant  = $me['is_super'] && !$targetIsSuper;
if ($canGrant && isset($_POST['permissions'])) {
    $given = json_decode((string) $_POST['permissions'], true);
    if (!is_array($given)) {
        $errors['permissions'] = 'Page access is not valid';
    } else {
        $flags = [];
        foreach ($menus as $key => $supported) {
            $row = [];
            foreach (['view', 'add', 'edit', 'delete'] as $a) {
                // Only actions the menu supports can be on
                $row[$a] = in_array($a, $supported, true) && !empty($given[$key][$a]) ? 1 : 0;
            }
            // Add, edit and delete need View
            if ($row['add'] || $row['edit'] || $row['delete']) $row['view'] = 1;
            $flags[$key] = $row;
        }
    }
}

if ($errors) {
    json_fields_error($errors);
}

// ----- Save -----
$pdo = db();
$pdo->beginTransaction();
try {
    if ($isEdit) {
        $sql    = 'UPDATE users SET name=?, username=?, email=?, mobile=?, status=?' . ($password !== '' ? ', password_hash=?' : '') . ' WHERE id=?';
        $values = [$name, $username, $email, $mobile ?: null, $status];
        if ($password !== '') $values[] = password_hash($password, PASSWORD_DEFAULT);
        $values[] = $id;
        $pdo->prepare($sql)->execute($values);
    } else {
        $pdo->prepare('INSERT INTO users (name, username, email, mobile, password_hash, status) VALUES (?,?,?,?,?,?)')
            ->execute([$name, $username, $email, $mobile ?: null, password_hash($password, PASSWORD_DEFAULT), $status]);
        $id = (int) $pdo->lastInsertId();
    }

    if ($flags !== null) {
        $up = $pdo->prepare('INSERT INTO user_permissions (user_id, menu_key, can_view, can_add, can_edit, can_delete) VALUES (?,?,?,?,?,?)
            ON DUPLICATE KEY UPDATE can_view = VALUES(can_view), can_add = VALUES(can_add), can_edit = VALUES(can_edit), can_delete = VALUES(can_delete)');
        foreach ($flags as $key => $f) {
            $up->execute([$id, $key, $f['view'], $f['add'], $f['edit'], $f['delete']]);
        }
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

log_message(($isEdit ? 'Edited' : 'Created') . " user #$id by #{$me['id']}");
json_success(['id' => $id], $isEdit ? 200 : 201);

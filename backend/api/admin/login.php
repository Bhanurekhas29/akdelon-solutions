<?php
// POST /api/admin/login.php  { login, password }
// "login" can be the username or the email.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);
start_session_safe();

$in       = json_input();
$login    = trim($in['login'] ?? '');
$password = (string) ($in['password'] ?? '');

if ($login === '' || $password === '') {
    json_error('Please enter your username/email and password');
}

// Simple brute force guard: 5 fails = wait 5 minutes
$_SESSION['fails'] = $_SESSION['fails'] ?? 0;
if ($_SESSION['fails'] >= 5 && time() < ($_SESSION['locked_until'] ?? 0)) {
    json_error('Too many attempts. Please try again in a few minutes.', 429);
}

$stmt = db()->prepare('SELECT id, password_hash FROM users WHERE email = ? OR username = ? LIMIT 1');
$stmt->execute([$login, $login]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    $_SESSION['fails']++;
    if ($_SESSION['fails'] >= 5) {
        $_SESSION['locked_until'] = time() + 300;
    }
    log_message("Failed admin login for: $login", 'WARN');
    usleep(500000); // slow down guessing
    json_error('Invalid username/email or password', 401);
}

// Password is right: check the account and role are switched on
$profile = auth_profile((int) $user['id']);
if ($profile['status'] !== 'active') {
    json_error('Your account is inactive. Please contact an administrator.', 403);
}

session_regenerate_id(true);
$_SESSION['fails'] = 0;
$_SESSION['admin'] = ['id' => $profile['id']]; // everything else is read fresh each request

json_success(['admin' => $profile]);

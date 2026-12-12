<?php
// POST /api/admin/logout.php
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);
start_session_safe();

$_SESSION = [];
session_destroy();

json_success(['message' => 'Logged out']);

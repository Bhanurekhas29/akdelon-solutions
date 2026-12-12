<?php
// GET /api/admin/me.php  -> the logged in user with role and permissions (401 if none)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['GET']);

json_success(['admin' => require_admin()]);

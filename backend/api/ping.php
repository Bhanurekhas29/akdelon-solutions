<?php
// Health check: GET /api/ping.php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/db.php';

api_start(['GET']);

// Try the database too
$dbOk = true;
try {
    db()->query('SELECT 1');
} catch (Throwable $e) {
    $dbOk = false;
}

json_success(['status' => 'ok', 'database' => $dbOk]);

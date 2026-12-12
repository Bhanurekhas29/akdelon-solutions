<?php
// GET /api/admin/enquiries_new.php -> how many enquiries are still "new", the newest id and the latest few (for the bell)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['GET']);
require_permission('enquiries', 'view');

$count  = (int) db()->query("SELECT COUNT(*) FROM enquiries WHERE status = 'new'")->fetchColumn();
$latest = (int) db()->query('SELECT COALESCE(MAX(id), 0) FROM enquiries')->fetchColumn();
$items  = db()->query("SELECT id, name, subject, created_at FROM enquiries WHERE status = 'new' ORDER BY id DESC LIMIT 5")->fetchAll();

json_success(['count' => $count, 'latest_id' => $latest, 'items' => $items]);

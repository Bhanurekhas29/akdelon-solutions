<?php
// POST /api/admin/home_order.php  { order: ["hero", "services", ...] }
// Changes the order the Home page sections appear in on the website.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';

api_start(['POST']);
$me = require_permission('home', 'edit');

$order = json_input()['order'] ?? null;
// Must contain every section exactly once
if (!is_array($order) || count($order) !== count(HOME_SECTIONS) || array_diff(HOME_SECTIONS, $order) || count(array_unique($order)) !== count($order)) {
    json_error('Invalid section order', 422);
}

set_setting('home_order', json_encode(array_values($order)));
log_message("Changed home section order by #{$me['id']}");
json_success(['order' => home_order()]);

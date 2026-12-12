<?php
// POST /api/admin/about_order.php  { order: ["hero", "who", ...] }
// Changes the order the About Us page sections appear in on the website.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/about.php';

api_start(['POST']);
$me = require_permission('about', 'edit');

$order = json_input()['order'] ?? null;
// Must contain every section exactly once
if (!is_array($order) || count($order) !== count(ABOUT_SECTIONS) || array_diff(ABOUT_SECTIONS, $order) || count(array_unique($order)) !== count($order)) {
    json_error('Invalid section order', 422);
}

set_setting('about_order', json_encode(array_values($order)));
log_message("Changed about section order by #{$me['id']}");
json_success(['order' => about_order()]);

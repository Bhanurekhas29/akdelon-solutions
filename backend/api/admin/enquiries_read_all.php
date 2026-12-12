<?php
// POST /api/admin/enquiries_read_all.php -> marks every "new" enquiry as read (used by the bell)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/logger.php';

api_start(['POST']);
$me = require_permission('enquiries', 'edit');

$n = db()->exec("UPDATE enquiries SET status = 'read' WHERE status = 'new'");
log_message("Marked $n enquiries as read by #{$me['id']}");
json_success(['updated' => (int) $n]);

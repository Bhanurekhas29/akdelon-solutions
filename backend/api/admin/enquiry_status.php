<?php
// POST /api/admin/enquiry_status.php  { id, status: "new" | "read" }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['POST']);
require_permission('enquiries', 'edit');

$in     = json_input();
$id     = (int) ($in['id'] ?? 0);
$status = $in['status'] ?? '';

if ($id < 1 || !in_array($status, ['new', 'read'], true)) {
    json_error('Invalid request');
}

$stmt = db()->prepare('UPDATE enquiries SET status = ? WHERE id = ?');
$stmt->execute([$status, $id]);

// rowCount is 0 when nothing changed, so check the row exists
$check = db()->prepare('SELECT COUNT(*) FROM enquiries WHERE id = ?');
$check->execute([$id]);
if (!$check->fetchColumn()) {
    json_error('Enquiry not found', 404);
}

json_success(['id' => $id, 'status' => $status]);

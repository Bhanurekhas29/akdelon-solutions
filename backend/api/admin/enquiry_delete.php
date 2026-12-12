<?php
// DELETE /api/admin/enquiry_delete.php  { ids: [1, 2, 3] }   (one or many)
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['DELETE', 'POST']);
require_permission('enquiries', 'delete');

$ids = json_input()['ids'] ?? [];
$ids = is_array($ids) ? array_values(array_unique(array_filter(array_map('intval', $ids), fn($i) => $i > 0))) : [];

if (!$ids) {
    json_error('Select at least one enquiry');
}
if (count($ids) > 500) {
    json_error('You can delete up to 500 enquiries at a time');
}

$marks = implode(',', array_fill(0, count($ids), '?'));
$stmt  = db()->prepare("DELETE FROM enquiries WHERE id IN ($marks)");
$stmt->execute($ids);

log_message('Deleted ' . $stmt->rowCount() . ' enquiries');
json_success(['deleted' => $stmt->rowCount()]);

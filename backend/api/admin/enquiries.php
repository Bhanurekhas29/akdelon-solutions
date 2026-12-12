<?php
// GET /api/admin/enquiries.php
//   ?id=5                        one enquiry (full message)
//   ?q=&status=&from=&to=&page=  the list
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/query.php';

api_start(['GET']);
require_permission('enquiries', 'view');

// One enquiry
if (isset($_GET['id'])) {
    $stmt = db()->prepare('SELECT id, name, email, phone, company, subject, message, status, created_at FROM enquiries WHERE id = ?');
    $stmt->execute([(int) $_GET['id']]);
    $row = $stmt->fetch();
    if (!$row) {
        json_error('Enquiry not found', 404);
    }
    json_success(['enquiry' => $row]);
}

// The list
[$page, $per, $offset] = page_params(10);
[$where, $params] = enquiry_filters();

$count = db()->prepare("SELECT COUNT(*) FROM enquiries $where");
$count->execute($params);
$total = (int) $count->fetchColumn();

$sql = "SELECT id, name, email, phone, subject, LEFT(message, 140) AS message_preview, CHAR_LENGTH(message) > 140 AS message_long, status, created_at
        FROM enquiries $where ORDER BY created_at DESC, id DESC LIMIT $per OFFSET $offset";
$stmt = db()->prepare($sql);
$stmt->execute($params);

json_success([
    'items'    => $stmt->fetchAll(),
    'total'    => $total,
    'page'     => $page,
    'per_page' => $per,
    'pages'    => max(1, (int) ceil($total / $per)),
]);

<?php
// GET /api/admin/enquiries_export.php?q=&status=&from=&to=
// Downloads an Excel file with the same filters as the list.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/query.php';
require_once __DIR__ . '/../../helpers/xlsx.php';

api_start(['GET']);
require_permission('enquiries', 'view');

[$where, $params] = enquiry_filters();

$stmt = db()->prepare("SELECT name, email, phone, company, subject, message, created_at, status
                       FROM enquiries $where ORDER BY created_at DESC, id DESC LIMIT 10000");
$stmt->execute($params);

$rows = [];
foreach ($stmt->fetchAll() as $r) {
    $rows[] = [$r['name'], $r['phone'], $r['email'], $r['company'], $r['subject'], $r['message'], date('d M Y, h:i A', strtotime($r['created_at'])), ucfirst($r['status'])];
}

// Info line: when it was exported, which filters were used and how many records
$filters = [];
if (($_GET['status'] ?? '') === 'new' || ($_GET['status'] ?? '') === 'read') $filters[] = 'Status: ' . ucfirst($_GET['status']);
if (trim((string) ($_GET['q'] ?? '')) !== '') $filters[] = 'Search: ' . trim((string) $_GET['q']);
if (($_GET['from'] ?? '') !== '' || ($_GET['to'] ?? '') !== '') $filters[] = 'Dates: ' . (($_GET['from'] ?? '') ?: 'start') . ' to ' . (($_GET['to'] ?? '') ?: 'today');
$info = 'Exported on ' . date('d M Y, h:i A') . '   |   Filter: ' . ($filters ? implode(', ', $filters) : 'All enquiries') . '   |   ' . count($rows) . ' record' . (count($rows) === 1 ? '' : 's');

xlsx_report(
    'enquiries-' . date('Y-m-d') . '.xlsx',
    'AKDELON SOLUTIONS  |  Website enquiries',
    $info,
    ['Name', 'Mobile', 'Email', 'Company', 'Service', 'Message', 'Date', 'Status'],
    $rows,
    [22, 16, 30, 26, 24, 55, 22, 11],
    7
);

<?php
// GET /api/admin/dashboard.php?days=7|30
// Numbers for the dashboard cards, the chart and the latest enquiries.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';

api_start(['GET']);
$me = require_permission('dashboard', 'view');

$days = (int) ($_GET['days'] ?? 7) === 30 ? 30 : 7;

// 1. Cards
$stats = db()->query("SELECT
        COUNT(*) AS total,
        COALESCE(SUM(status = 'new'), 0) AS new_count,
        COALESCE(SUM(status = 'read'), 0) AS read_count,
        COALESCE(SUM(created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')), 0) AS this_month,
        COALESCE(SUM(created_at >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01') AND created_at < DATE_FORMAT(CURDATE(), '%Y-%m-01')), 0) AS last_month,
        COALESCE(SUM(created_at >= CURDATE()), 0) AS today,
        COALESCE(SUM(created_at >= CURDATE() - INTERVAL 6 DAY), 0) AS week,
        COALESCE(SUM(created_at >= CURDATE() - INTERVAL 13 DAY AND created_at < CURDATE() - INTERVAL 6 DAY), 0) AS prev_week
    FROM enquiries")->fetch();

// 2. Chart: one number per day (days with no enquiries count as 0)
$from = date('Y-m-d', strtotime('-' . ($days - 1) . ' days'));
$q = db()->prepare('SELECT DATE(created_at) AS day, COUNT(*) AS c FROM enquiries WHERE created_at >= ? GROUP BY DATE(created_at)');
$q->execute(["$from 00:00:00"]);
$perDay = $q->fetchAll(PDO::FETCH_KEY_PAIR);

$series = [];
for ($i = $days - 1; $i >= 0; $i--) {
    $d        = date('Y-m-d', strtotime("-$i days"));
    $series[] = ['date' => $d, 'count' => (int) ($perDay[$d] ?? 0)];
}

// 3. Latest 5 (only for roles that may see enquiries)
$latest = null;
if (can($me, 'enquiries', 'view')) {
    $latest = db()->query('SELECT id, name, email, subject, status, created_at FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 5')->fetchAll();
}

json_success([
    'stats'  => [
        'total'      => (int) $stats['total'],
        'new'        => (int) $stats['new_count'],
        'read'       => (int) $stats['read_count'],
        'this_month' => (int) $stats['this_month'],
        'last_month' => (int) $stats['last_month'],
        'today'      => (int) $stats['today'],
        'week'       => (int) $stats['week'],
        'prev_week'  => (int) $stats['prev_week'],
    ],
    'days'   => $days,
    'series' => $series,
    'latest' => $latest,
]);

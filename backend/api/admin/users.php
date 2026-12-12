<?php
// GET /api/admin/users.php
//   ?meta=1                     the menus and their actions (for the page access grid)
//   ?id=3                       one user
//   ?q=&status=&page=           the list
// Only a Super Admin also gets each user's page permissions.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/query.php';

api_start(['GET']);
$me = require_permission('users', 'view');

$cols = 'u.id, u.name, u.username, u.email, u.mobile, u.status, u.is_super, u.created_at';

// Adds a "permissions" map to each user (Super Admin viewers only)
function attach_permissions(array $rows, array $me): array
{
    foreach ($rows as &$r) {
        $r['is_super'] = (bool) $r['is_super'];
    }
    unset($r);
    if (!$me['is_super'] || !$rows) {
        return $rows;
    }

    $ids   = array_column($rows, 'id');
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $q = db()->prepare("SELECT user_id, menu_key, can_view, can_add, can_edit, can_delete FROM user_permissions WHERE user_id IN ($marks)");
    $q->execute($ids);
    $map = [];
    foreach ($q->fetchAll() as $p) {
        $map[$p['user_id']][$p['menu_key']] = [
            'view' => (bool) $p['can_view'], 'add' => (bool) $p['can_add'],
            'edit' => (bool) $p['can_edit'], 'delete' => (bool) $p['can_delete'],
        ];
    }
    foreach ($rows as &$r) {
        $r['permissions'] = $map[$r['id']] ?? new stdClass();
    }
    return $rows;
}

// Menus for the form
if (isset($_GET['meta'])) {
    $menus = require __DIR__ . '/../../config/menus.php';
    foreach (require __DIR__ . '/../../config/super_only.php' as $k) {
        unset($menus[$k]);
    }
    json_success(['menus' => $menus]);
}

// One user
if (isset($_GET['id'])) {
    $stmt = db()->prepare("SELECT $cols FROM users u WHERE u.id = ?");
    $stmt->execute([(int) $_GET['id']]);
    $row = $stmt->fetch();
    if (!$row) {
        json_error('User not found', 404);
    }
    json_success(['user' => attach_permissions([$row], $me)[0]]);
}

// The list
[$page, $per, $offset] = page_params(10);
$where  = [];
$params = [];

$q = trim((string) ($_GET['q'] ?? ''));
if ($q !== '') {
    $like    = like_term($q);
    $where[] = '(u.name LIKE ? OR u.username LIKE ? OR u.email LIKE ? OR u.mobile LIKE ?)';
    array_push($params, $like, $like, $like, $like);
}
if (in_array($_GET['status'] ?? '', ['active', 'inactive'], true)) {
    $where[]  = 'u.status = ?';
    $params[] = $_GET['status'];
}
$w = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$count = db()->prepare("SELECT COUNT(*) FROM users u $w");
$count->execute($params);
$total = (int) $count->fetchColumn();

$stmt = db()->prepare("SELECT $cols FROM users u $w ORDER BY u.is_super DESC, u.id DESC LIMIT $per OFFSET $offset");
$stmt->execute($params);

json_success([
    'items'    => attach_permissions($stmt->fetchAll(), $me),
    'total'    => $total,
    'page'     => $page,
    'per_page' => $per,
    'pages'    => max(1, (int) ceil($total / $per)),
]);

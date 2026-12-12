<?php
// Login session and permission helpers.
require_once __DIR__ . '/db.php';

function start_session_safe(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
        session_start();
    }
}

// Loads a user with their page permissions (fresh from the database)
function auth_profile(int $id): ?array
{
    $stmt = db()->prepare('SELECT id, name, username, email, mobile, status, is_super FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $u = $stmt->fetch();
    if (!$u) {
        return null;
    }

    $menus   = require __DIR__ . '/../config/menus.php';
    $isSuper = (bool) $u['is_super'];
    $superOnly = require __DIR__ . '/../config/super_only.php'; // never given to other users

    // Start with nothing allowed
    $perms = [];
    foreach ($menus as $key => $actions) {
        $perms[$key] = ['view' => false, 'add' => false, 'edit' => false, 'delete' => false];
    }

    if ($isSuper) {
        // Super Admin always has full access
        foreach ($menus as $key => $actions) {
            foreach ($actions as $a) {
                $perms[$key][$a] = true;
            }
        }
    } else {
        $q = db()->prepare('SELECT menu_key, can_view, can_add, can_edit, can_delete FROM user_permissions WHERE user_id = ?');
        $q->execute([$id]);
        foreach ($q->fetchAll() as $row) {
            $key = $row['menu_key'];
            if (!isset($menus[$key]) || in_array($key, $superOnly, true)) {
                continue;
            }
            foreach (['view', 'add', 'edit', 'delete'] as $a) {
                // Only actions the menu supports
                $perms[$key][$a] = in_array($a, $menus[$key], true) && (bool) $row["can_$a"];
            }
        }
    }

    return [
        'id'            => (int) $u['id'],
        'name'          => $u['name'],
        'username'      => $u['username'],
        'email'         => $u['email'],
        'mobile'        => $u['mobile'],
        'status'        => $u['status'],
        'is_super'      => $isSuper,
        'permissions'   => $perms,
    ];
}

// Block the request if nobody is logged in (or the account is switched off)
function require_admin(): array
{
    start_session_safe();
    $id = (int) ($_SESSION['admin']['id'] ?? 0);
    $profile = $id ? auth_profile($id) : null;

    if (!$profile || $profile['status'] !== 'active') {
        $_SESSION = [];
        json_error('Unauthorized', 401);
    }
    return $profile;
}

function can(array $profile, string $menu, string $action = 'view'): bool
{
    return !empty($profile['permissions'][$menu][$action]);
}

// Block the request unless this user may do this action on this menu
function require_permission(string $menu, string $action = 'view'): array
{
    $profile = require_admin();
    if (!can($profile, $menu, $action)) {
        json_error('Access denied. You do not have permission to do this.', 403);
    }
    return $profile;
}

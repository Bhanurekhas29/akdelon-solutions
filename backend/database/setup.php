<?php
// Creates the database and tables.
// Run from terminal:  php backend/database/setup.php
// Safe to run many times: it only adds what is missing.
require_once __DIR__ . '/../config/config.php';

header('Content-Type: text/plain; charset=utf-8');

// ----- Small helpers -----
function table_exists(PDO $pdo, string $table): bool
{
    $s = $pdo->prepare('SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?');
    $s->execute([DB_NAME, $table]);
    return (bool) $s->fetchColumn();
}

function column_exists(PDO $pdo, string $table, string $column): bool
{
    $s = $pdo->prepare('SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?');
    $s->execute([DB_NAME, $table, $column]);
    return (bool) $s->fetchColumn();
}

// Adds a column only if it is missing
function ensure_column(PDO $pdo, string $table, string $column, string $definition): void
{
    if (!column_exists($pdo, $table, $column)) {
        $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$column` $definition");
        echo "Column added: $table.$column\n";
    }
}

function fk_exists(PDO $pdo, string $table, string $name): bool
{
    $s = $pdo->prepare("SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
        WHERE CONSTRAINT_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? AND CONSTRAINT_TYPE = 'FOREIGN KEY'");
    $s->execute([DB_NAME, $table, $name]);
    return (bool) $s->fetchColumn();
}

try {
    // 1. Connect to the server (no database yet)
    $pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';charset=utf8mb4', DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ] + (defined('DB_SSL_CA') && DB_SSL_CA ? [PDO::MYSQL_ATTR_SSL_CA => DB_SSL_CA] : []));

    // 2. Create the database
    $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    $pdo->exec('USE `' . DB_NAME . '`');
    echo "Database ready: " . DB_NAME . "\n";

    // 3. Older installs called the user table "admins"
    if (!table_exists($pdo, 'users') && table_exists($pdo, 'admins')) {
        $pdo->exec('RENAME TABLE admins TO users');
        echo "Table renamed: admins -> users\n";
    }

    // 4. Tables (images are stored as file paths only)
    $engine = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $tables = [
        // Admin panel users. is_super = 1 is the Super Admin (full access, manages everyone).
        'users' => "CREATE TABLE IF NOT EXISTS users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            username VARCHAR(50) NULL UNIQUE,
            email VARCHAR(150) NOT NULL UNIQUE,
            mobile VARCHAR(20) NULL,
            password_hash VARCHAR(255) NOT NULL,
            is_super TINYINT(1) NOT NULL DEFAULT 0,
            status ENUM('active','inactive') NOT NULL DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) $engine",

        // Which pages each user can open and what they can do there
        'user_permissions' => "CREATE TABLE IF NOT EXISTS user_permissions (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id INT UNSIGNED NOT NULL,
            menu_key VARCHAR(50) NOT NULL,
            can_view TINYINT(1) NOT NULL DEFAULT 0,
            can_add TINYINT(1) NOT NULL DEFAULT 0,
            can_edit TINYINT(1) NOT NULL DEFAULT 0,
            can_delete TINYINT(1) NOT NULL DEFAULT 0,
            UNIQUE KEY user_menu (user_id, menu_key),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) $engine",

        // Password reset links (token is stored as a hash)
        'password_resets' => "CREATE TABLE IF NOT EXISTS password_resets (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            admin_id INT UNSIGNED NOT NULL,
            token_hash CHAR(64) NOT NULL,
            expires_at DATETIME NOT NULL,
            used TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX (token_hash),
            FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
        ) $engine",

        // Messages from the website contact form
        'enquiries' => "CREATE TABLE IF NOT EXISTS enquiries (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL,
            phone VARCHAR(30) NULL,
            subject VARCHAR(150) NULL,
            message TEXT NOT NULL,
            status ENUM('new','read') NOT NULL DEFAULT 'new',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_status (status),
            INDEX idx_created (created_at)
        ) $engine",

        // Uploaded files: only the path is saved
        'media' => "CREATE TABLE IF NOT EXISTS media (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            file_path VARCHAR(255) NOT NULL,
            alt_text VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) $engine",

        // Editable site text (key/value), e.g. contact email, phone
        'settings' => "CREATE TABLE IF NOT EXISTS settings (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            setting_key VARCHAR(100) NOT NULL UNIQUE,
            setting_value TEXT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) $engine",

        // SEO details for each website page
        'seo_pages' => "CREATE TABLE IF NOT EXISTS seo_pages (
            page_key VARCHAR(40) PRIMARY KEY,
            title VARCHAR(150) NOT NULL,
            meta_description VARCHAR(300) NOT NULL,
            primary_keywords VARCHAR(255) NULL,
            secondary_keywords VARCHAR(500) NULL,
            canonical_url VARCHAR(255) NULL,
            robots VARCHAR(20) NOT NULL DEFAULT 'index,follow',
            og_title VARCHAR(150) NULL,
            og_description VARCHAR(300) NULL,
            og_image VARCHAR(255) NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) $engine",

        // Old table from step 1. Not used any more (enquiries replaces it).
        'contact_messages' => "CREATE TABLE IF NOT EXISTS contact_messages (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL,
            phone VARCHAR(30) NULL,
            subject VARCHAR(150) NULL,
            message TEXT NOT NULL,
            is_read TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) $engine",
    ];

    foreach ($tables as $name => $sql) {
        $pdo->exec($sql);
        echo "Table ready: $name\n";
    }

    // 5. Add missing columns to a users table made by an older version
    ensure_column($pdo, 'users', 'username', 'VARCHAR(50) NULL UNIQUE AFTER name');
    ensure_column($pdo, 'users', 'mobile', 'VARCHAR(20) NULL AFTER email');
    ensure_column($pdo, 'users', 'is_super', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER password_hash');
    ensure_column($pdo, 'users', 'status', "ENUM('active','inactive') NOT NULL DEFAULT 'active' AFTER is_super");
    ensure_column($pdo, 'users', 'updated_at', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

    // Website enquiry form: company is saved, email is optional
    ensure_column($pdo, 'enquiries', 'company', 'VARCHAR(150) NULL AFTER phone');
    $pdo->exec('ALTER TABLE enquiries MODIFY email VARCHAR(150) NULL');

    // Profile photos are not used any more
    if (column_exists($pdo, 'users', 'profile_photo')) {
        $pdo->exec('ALTER TABLE users DROP COLUMN profile_photo');
        echo "Column removed: users.profile_photo\n";
    }

    // 6. Roles are no longer used. Move old role data to the users, then remove it.
    if (table_exists($pdo, 'roles') && column_exists($pdo, 'users', 'role_id')) {
        $pdo->exec("UPDATE users u JOIN roles r ON r.id = u.role_id SET u.is_super = 1 WHERE r.name = 'Super Admin'");
        if (table_exists($pdo, 'role_permissions')) {
            // Each user keeps what their role could do
            $pdo->exec("INSERT IGNORE INTO user_permissions (user_id, menu_key, can_view, can_add, can_edit, can_delete)
                SELECT u.id, rp.menu_key, rp.can_view, rp.can_add, rp.can_edit, rp.can_delete
                FROM users u JOIN role_permissions rp ON rp.role_id = u.role_id
                WHERE u.is_super = 0 AND rp.menu_key IN ('dashboard','enquiries','users')");
        }
        if (fk_exists($pdo, 'users', 'fk_users_role')) {
            $pdo->exec('ALTER TABLE users DROP FOREIGN KEY fk_users_role');
        }
        $pdo->exec('ALTER TABLE users DROP COLUMN role_id');
        $pdo->exec('DROP TABLE IF EXISTS role_permissions');
        $pdo->exec('DROP TABLE IF EXISTS roles');
        echo "Roles removed (users now have their own permissions)\n";
    }

    // 7. There must always be one Super Admin: the oldest user
    if (!(int) $pdo->query('SELECT COUNT(*) FROM users WHERE is_super = 1')->fetchColumn()) {
        $pdo->exec('UPDATE users SET is_super = 1 ORDER BY id LIMIT 1');
    }

    // 8. First user (only if there are none)
    if (!(int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn()) {
        $stmt = $pdo->prepare('INSERT INTO users (name, username, email, password_hash, is_super) VALUES (?, ?, ?, ?, 1)');
        $stmt->execute(['Admin', ADMIN_DEFAULT_USERNAME, ADMIN_DEFAULT_EMAIL, password_hash(ADMIN_DEFAULT_PASSWORD, PASSWORD_DEFAULT)]);
        echo "Super Admin created: " . ADMIN_DEFAULT_USERNAME . " / " . ADMIN_DEFAULT_EMAIL . " (change the password after login)\n";
    }

    // 9. First install only: load the starting website content (texts and picture paths)
    $seed = __DIR__ . '/seed_content.sql';
    if (is_file($seed) && !(int) $pdo->query('SELECT COUNT(*) FROM settings')->fetchColumn()) {
        foreach (file($seed, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            if (stripos($line, 'INSERT') === 0) {
                $pdo->exec($line);
            }
        }
        echo "Starting content loaded\n";
    }

    echo "\nSetup finished.\n";
} catch (PDOException $e) {
    http_response_code(500);
    echo "Setup failed: " . $e->getMessage() . "\n";
    exit(1);
}

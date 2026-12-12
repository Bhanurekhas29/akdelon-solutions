<?php
// COPY THIS FILE to config.php and fill in the real values (config.php is never committed).
// On the live server (Docker) this file is used as config.php: every value below is read from an environment variable first.
// App and database settings.
// Change these values for your own machine.

// --- Database ---
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', (int) (getenv('DB_PORT') ?: 3306));
define('DB_NAME', getenv('DB_NAME') ?: 'akdelon_solutions_db');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: 'your-database-password');
define('DB_SSL_CA', getenv('DB_SSL') ? '/etc/ssl/certs/ca-certificates.crt' : null); // TiDB Cloud needs a secure connection

// --- App ---
define('APP_ENV', getenv('APP_ENV') ?: 'development'); // development | production
define('FRONTEND_ORIGIN', getenv('FRONTEND_ORIGIN') ?: 'http://localhost:5173'); // the website address (Vite dev server locally)

define('APP_TIMEZONE', 'Asia/Kolkata');   // used by PHP and MySQL
date_default_timezone_set(APP_TIMEZONE);

// --- Secrets ---
// Encrypts saved passwords (e.g. the email password). Keep it private. Use a new one on the live server.
define('APP_KEY', getenv('APP_KEY') ?: 'put-a-long-random-secret-here'); // e.g. run: php -r "echo bin2hex(random_bytes(32));"

// --- Paths ---
define('ROOT_PATH', dirname(__DIR__));
define('MEDIA_PATH', ROOT_PATH . '/media');   // uploaded images live here
define('LOG_PATH', ROOT_PATH . '/logs');
define('MEDIA_URL', '/media');                // public URL prefix (DB stores paths only)

// --- Uploads ---
define('MAX_UPLOAD_MB', 5);
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

// --- First admin user (created by setup.php). Change after first login! ---
define('ADMIN_DEFAULT_USERNAME', 'admin');
define('ADMIN_DEFAULT_EMAIL', 'admin@akdelon.com');
define('ADMIN_DEFAULT_PASSWORD', getenv('ADMIN_DEFAULT_PASSWORD') ?: 'choose-a-strong-password');

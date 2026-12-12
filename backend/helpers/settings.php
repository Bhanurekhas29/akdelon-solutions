<?php
// Read and save site settings (the key/value "settings" table).

// Returns [key => value] for the keys asked (missing ones are null)
function get_settings(array $keys): array
{
    $marks = implode(',', array_fill(0, count($keys), '?'));
    $stmt  = db()->prepare("SELECT setting_key, setting_value FROM settings WHERE setting_key IN ($marks)");
    $stmt->execute($keys);
    $found = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    $out = [];
    foreach ($keys as $k) {
        $out[$k] = $found[$k] ?? null;
    }
    return $out;
}

function set_setting(string $key, ?string $value): void
{
    db()->prepare('INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)')->execute([$key, $value]);
}

// The brand settings shaped for the admin form and the website
function brand_settings(): array
{
    $s = get_settings(['brand_site_name', 'brand_header_logo', 'brand_footer_logo', 'brand_favicon', 'brand_show_credit', 'brand_credit_url']);
    return [
        'site_name'   => $s['brand_site_name'] ?? 'Akdelon Solutions',
        'header_logo' => $s['brand_header_logo'],
        'footer_logo' => $s['brand_footer_logo'],
        'favicon'     => $s['brand_favicon'],
        'show_credit' => ($s['brand_show_credit'] ?? '1') === '1',
        'credit_url'  => $s['brand_credit_url'] ?? '',
    ];
}

// ----- Email settings -----

// Passwords are saved encrypted (AES-256-GCM with APP_KEY), never as plain text
function secret_encrypt(string $plain): string
{
    $key = hash('sha256', APP_KEY, true);
    $iv  = random_bytes(12);
    $enc = openssl_encrypt($plain, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
    return base64_encode($iv . $tag . $enc);
}

function secret_decrypt(?string $stored): ?string
{
    if (!$stored) {
        return null;
    }
    $raw = base64_decode($stored, true);
    if ($raw === false || strlen($raw) < 29) {
        return null;
    }
    $key = hash('sha256', APP_KEY, true);
    $out = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16));
    return $out === false ? null : $out;
}

// Email settings for the admin form. The password is never sent back, only whether one is saved.
function email_settings(): array
{
    $keys = ['enabled', 'provider', 'host', 'port', 'encryption', 'username', 'password', 'from_email', 'from_name', 'reply_to', 'notify_to'];
    $s = get_settings(array_map(fn($k) => "email_$k", $keys));
    return [
        'enabled'      => ($s['email_enabled'] ?? '0') === '1',
        'provider'     => $s['email_provider'] ?? 'gmail',
        'host'         => $s['email_host'] ?? 'smtp.gmail.com',
        'port'         => (int) ($s['email_port'] ?? 587),
        'encryption'   => $s['email_encryption'] ?? 'tls',
        'username'     => $s['email_username'] ?? '',
        'has_password' => !empty($s['email_password']),
        'from_email'   => $s['email_from_email'] ?? '',
        'from_name'    => $s['email_from_name'] ?? '',
        'reply_to'     => $s['email_reply_to'] ?? '',
        'notify_to'    => $s['email_notify_to'] ?? '',
    ];
}

// Saved email settings including the decrypted password (server use only, never sent to the browser)
function email_config(): array
{
    $c = email_settings();
    $c['password'] = secret_decrypt(get_settings(['email_password'])['email_password']) ?? '';
    return $c;
}

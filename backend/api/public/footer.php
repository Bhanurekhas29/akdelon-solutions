<?php
// GET /api/public/footer.php  (no login) - everything the website footer shows
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/header.php';
require_once __DIR__ . '/../../helpers/footer.php';

api_start(['GET']);
$brand = brand_settings();
$footer = footer_settings();
// Only links that are switched on and have an address
$footer['social'] = array_values(array_filter($footer['social'], fn($s) => !empty($s['enabled']) && $s['url'] !== ''));
json_success(['footer' => $footer + [
    'nav_items'   => header_settings()['items'], // same links as the header menu
    'logo'        => $brand['footer_logo'] ?: $brand['header_logo'],
    'site_name'   => $brand['site_name'],
    'show_credit' => $brand['show_credit'] && $brand['credit_url'] !== '',
    'credit_url'  => $brand['credit_url'],
]]);

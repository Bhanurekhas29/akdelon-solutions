<?php
// GET /api/public/footer.php  (no login) - everything the website footer shows
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/header.php';
require_once __DIR__ . '/../../helpers/footer.php';

api_start(['GET']);
$brand = brand_settings();
json_success(['footer' => footer_settings() + [
    'nav_items'   => header_settings()['items'], // same links as the header menu
    'logo'        => $brand['footer_logo'] ?: $brand['header_logo'],
    'site_name'   => $brand['site_name'],
    'show_credit' => $brand['show_credit'] && $brand['credit_url'] !== '',
    'credit_url'  => $brand['credit_url'],
]]);

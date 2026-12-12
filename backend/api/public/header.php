<?php
// GET /api/public/header.php  (no login) - menu links, button and logo for the website header
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/header.php';

api_start(['GET']);
$brand = brand_settings();
json_success(['header' => header_settings() + ['logo' => $brand['header_logo'], 'site_name' => $brand['site_name']]]);

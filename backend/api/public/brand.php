<?php
// GET /api/public/brand.php  (no login) - brand details for the website header, footer and tab icon
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';

api_start(['GET']);
json_success(['brand' => brand_settings()]);

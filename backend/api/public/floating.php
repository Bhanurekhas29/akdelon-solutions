<?php
// GET /api/public/floating.php  (no login) - the floating contact icons
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/floating.php';

api_start(['GET']);
json_success(['floating' => floating_settings()]);

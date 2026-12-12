<?php
// GET /api/public/cta.php  (no login) - the Call to Action banner
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/cta.php';

api_start(['GET']);
json_success(['cta' => cta_settings()]);

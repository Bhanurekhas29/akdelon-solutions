<?php
// GET /api/public/services_page.php  (no login) - the sections of the Services page
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/services_page.php';

api_start(['GET']);
json_success(['hero' => svc_hero_settings(), 'details' => svc_details_settings(), 'order' => svc_order()]);

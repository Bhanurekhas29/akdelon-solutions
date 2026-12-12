<?php
// GET /api/public/home.php  (no login) - the sections of the Home page
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';

api_start(['GET']);
json_success(['hero' => hero_settings(), 'services' => services_settings(), 'advantage' => advantage_settings(), 'engagement' => engagement_settings(), 'contact' => contact_settings(), 'order' => home_order()]);

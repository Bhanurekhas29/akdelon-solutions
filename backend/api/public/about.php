<?php
// GET /api/public/about.php  (no login) - the sections of the About Us page
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/about.php';

api_start(['GET']);
json_success(['hero' => about_hero_settings(), 'who' => about_who_settings(), 'vision' => about_vision_settings(), 'values' => about_values_settings(), 'order' => about_order()]);

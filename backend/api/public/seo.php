<?php
// GET /api/public/seo.php  (no login) - SEO details of every page for the website <head>
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/seo.php';

api_start(['GET']);
json_success(['seo' => seo_all()]);

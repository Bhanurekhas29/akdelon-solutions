<?php
// Home page > The Akdelon Advantage section background picture.
// POST /api/admin/home_advantage_image.php (form data): image (file) to replace it, or remove_image=1 to remove it.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['POST']);
$me = require_permission('home', 'edit');

if (!$_POST && !$_FILES && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}

$file = $_FILES['image'] ?? null;
$current = advantage_settings()['bg_image'];

if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    if ($e = image_error($file, 4)) {
        json_fields_error(['image' => $e]);
    }
    delete_media($current);
    set_setting('home_advantage_image', save_image($file, 'home'));
} elseif (!empty($_POST['remove_image'])) {
    delete_media($current);
    set_setting('home_advantage_image', null);
}

log_message("Changed advantage section picture by #{$me['id']}");
json_success(['advantage' => advantage_settings()]);

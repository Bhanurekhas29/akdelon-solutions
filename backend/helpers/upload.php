<?php
// Saves an uploaded image to backend/media and returns its path.
// Only the PATH goes to the database, never the image itself.
require_once __DIR__ . '/../config/config.php';

const IMAGE_EXTENSIONS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];

// Returns an error text if the file is not a good image, or null if it is fine
function image_error(array $file, int $maxMb = MAX_UPLOAD_MB): ?string
{
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE || $file['size'] > $maxMb * 1024 * 1024) {
        return "Image must be $maxMb MB or smaller";
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return 'Upload failed. Please try again';
    }
    // Check the real file type, not the name
    if (!in_array(mime_content_type($file['tmp_name']), ALLOWED_IMAGE_TYPES, true)) {
        return 'Only JPG, PNG, WEBP or GIF images are allowed';
    }
    return null;
}

function save_image(array $file, string $folder = 'general'): string
{
    if ($error = image_error($file)) {
        json_error($error);
    }

    $folder = preg_replace('/[^a-z0-9_-]/i', '', $folder);
    $dir    = MEDIA_PATH . '/' . $folder;
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    // Extension comes from the real type
    $ext  = IMAGE_EXTENSIONS[mime_content_type($file['tmp_name'])];
    $name = bin2hex(random_bytes(8)) . '.' . $ext;
    move_uploaded_file($file['tmp_name'], "$dir/$name");

    return MEDIA_URL . "/$folder/$name"; // e.g. /media/profiles/ab12.jpg
}

// Deletes a file saved by save_image (the path must be inside /media)
function delete_media(?string $path): void
{
    if (!$path || strpos($path, MEDIA_URL . '/') !== 0 || strpos($path, '..') !== false) {
        return;
    }
    $file = MEDIA_PATH . substr($path, strlen(MEDIA_URL));
    if (is_file($file)) {
        @unlink($file);
    }
}

// ----- Custom icon pictures (optional, up to 1 MB each) -----
// Reads the icon picture choices of a list of items: file field "<field>_<n>", saved path in item "icon_image".
function icon_inputs(array $given, string $field, array $saved, string $errPrefix, array &$errors): array
{
    $out = [];
    foreach ($given as $i => $it) {
        $keep = (string) ($it['icon_image'] ?? '');
        $file = $_FILES["{$field}_$i"] ?? null;
        $has  = $file && $file['error'] !== UPLOAD_ERR_NO_FILE;
        if ($has && ($e = image_error($file, 1))) $errors["$errPrefix.$i.icon_image"] = $e;
        $out[] = ['keep' => in_array($keep, $saved, true) ? $keep : null, 'file' => $has ? $file : null];
    }
    return $out;
}

// Saves the new icon pictures, deletes the ones nobody uses any more and returns the path (or null) for each item
function icon_finish(array $icons, array $saved): array
{
    $paths = [];
    foreach ($icons as $ic) {
        $paths[] = $ic['file'] ? save_image($ic['file'], 'icons') : $ic['keep'];
    }
    $kept = array_filter($paths);
    foreach ($saved as $old) {
        if (!in_array($old, $kept, true)) delete_media($old);
    }
    return $paths;
}

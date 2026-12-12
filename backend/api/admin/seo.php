<?php
// SEO settings for each website page.
// GET  /api/admin/seo.php -> all pages
// POST /api/admin/seo.php (form data) -> save
//   pages = JSON {page_key: {title, meta_description, ...}}, og_image_<page> (file), remove_og_image_<page>
// Title and meta description are required; everything else is optional.
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/seo.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('seo', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['seo' => seo_all()]);
}

if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}

$given = json_decode((string) ($_POST['pages'] ?? ''), true);
if (!is_array($given)) {
    json_error('Invalid request');
}

$pages   = require __DIR__ . '/../../config/seo_pages.php';
$current = seo_all();
$clean   = [];
$errors  = []; // "page.field" => message (the form shows them on the right tab)

$text = fn($v, int $max) => mb_substr(trim((string) $v), 0, $max);

foreach ($pages as $key => $label) {
    $in = $given[$key] ?? [];
    $row = [
        'title'              => trim((string) ($in['title'] ?? '')),
        'meta_description'   => trim((string) ($in['meta_description'] ?? '')),
        'primary_keywords'   => trim((string) ($in['primary_keywords'] ?? '')),
        'secondary_keywords' => trim((string) ($in['secondary_keywords'] ?? '')),
        'canonical_url'      => trim((string) ($in['canonical_url'] ?? '')),
        'robots'             => (string) ($in['robots'] ?? 'index,follow'),
        'og_title'           => trim((string) ($in['og_title'] ?? '')),
        'og_description'     => trim((string) ($in['og_description'] ?? '')),
    ];

    if ($row['title'] === '') $errors["$key.title"] = 'Enter the page title';
    elseif (mb_strlen($row['title']) > 70) $errors["$key.title"] = 'Title must be 70 characters or less';

    if ($row['meta_description'] === '') $errors["$key.meta_description"] = 'Enter the meta description';
    elseif (mb_strlen($row['meta_description']) > 200) $errors["$key.meta_description"] = 'Meta description must be 200 characters or less';

    if (mb_strlen($row['primary_keywords']) > 255) $errors["$key.primary_keywords"] = 'Keep this to 255 characters or less';
    if (mb_strlen($row['secondary_keywords']) > 500) $errors["$key.secondary_keywords"] = 'Keep this to 500 characters or less';
    if (mb_strlen($row['og_title']) > 100) $errors["$key.og_title"] = 'Keep this to 100 characters or less';
    if (mb_strlen($row['og_description']) > 200) $errors["$key.og_description"] = 'Keep this to 200 characters or less';

    if ($row['canonical_url'] !== '' && (!preg_match('#^https?://#i', $row['canonical_url']) || !filter_var($row['canonical_url'], FILTER_VALIDATE_URL) || strlen($row['canonical_url']) > 255)) {
        $errors["$key.canonical_url"] = 'Enter a valid link starting with http:// or https://';
    }
    if (!in_array($row['robots'], ['index,follow', 'noindex,follow', 'noindex,nofollow'], true)) {
        $errors["$key.robots"] = 'Choose a valid option';
    }

    $file = $_FILES["og_image_$key"] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE && ($e = image_error($file, 2))) {
        $errors["$key.og_image"] = $e;
    }
    $clean[$key] = $row;
}

if ($errors) {
    json_fields_error($errors);
}

$sql = 'INSERT INTO seo_pages (page_key, title, meta_description, primary_keywords, secondary_keywords, canonical_url, robots, og_title, og_description, og_image)
        VALUES (?,?,?,?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE title=VALUES(title), meta_description=VALUES(meta_description), primary_keywords=VALUES(primary_keywords),
        secondary_keywords=VALUES(secondary_keywords), canonical_url=VALUES(canonical_url), robots=VALUES(robots),
        og_title=VALUES(og_title), og_description=VALUES(og_description), og_image=VALUES(og_image)';
$stmt = db()->prepare($sql);

foreach ($clean as $key => $r) {
    $image = $current[$key]['og_image'];
    $file  = $_FILES["og_image_$key"] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        delete_media($image);
        $image = save_image($file, 'seo');
    } elseif (!empty($_POST["remove_og_image_$key"])) {
        delete_media($image);
        $image = null;
    }
    $stmt->execute([
        $key, $r['title'], $r['meta_description'], $r['primary_keywords'] ?: null, $r['secondary_keywords'] ?: null,
        $r['canonical_url'] ?: null, $r['robots'], $r['og_title'] ?: null, $r['og_description'] ?: null, $image,
    ]);
}

log_message("Saved SEO settings by #{$me['id']}");
json_success(['seo' => seo_all()]);

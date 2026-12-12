<?php
// Website header settings.
// GET  /api/admin/header.php -> current values
// POST /api/admin/header.php  JSON { items: [{label, link}], cta: {show, label, link} }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/header.php';

api_start(['GET', 'POST']);
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$me = require_permission('header', $isPost ? 'edit' : 'view');

if (!$isPost) {
    json_success(['header' => header_settings()]);
}

$in = json_input();

// A link is a path on this website ("/about-us", "/#contact") or a full web address
$linkError = function (string $l): ?string {
    if ($l === '') return 'Enter the link';
    if (strlen($l) > 255) return 'Link must be 255 characters or less';
    if (preg_match('#^/(?!/)[^\s]*$#', $l) || (preg_match('#^https?://#i', $l) && filter_var($l, FILTER_VALIDATE_URL))) return null;
    return 'Use a link like /about-us or https://example.com';
};

$errors = [];
$items  = [];
$given  = is_array($in['items'] ?? null) ? $in['items'] : [];
if (count($given) < 1 || count($given) > 6) {
    json_error('Add 1 to 6 menu links', 422);
}
foreach (array_values($given) as $i => $it) {
    $label = trim((string) ($it['label'] ?? ''));
    $link  = trim((string) ($it['link'] ?? ''));
    if ($label === '') $errors["items.$i.label"] = 'Enter the menu name';
    elseif (mb_strlen($label) > 30) $errors["items.$i.label"] = 'Keep this to 30 characters or less';
    if ($e = $linkError($link)) $errors["items.$i.link"] = $e;
    $items[] = ['label' => $label, 'link' => $link];
}

$cta = ['show' => !empty($in['cta']['show']), 'label' => trim((string) ($in['cta']['label'] ?? '')), 'link' => trim((string) ($in['cta']['link'] ?? ''))];
if ($cta['show']) {
    if ($cta['label'] === '') $errors['cta.label'] = 'Enter the button text';
    elseif (mb_strlen($cta['label']) > 40) $errors['cta.label'] = 'Keep this to 40 characters or less';
    if ($e = $linkError($cta['link'])) $errors['cta.link'] = $e;
}

if ($errors) {
    json_fields_error($errors);
}

set_setting('header_config', json_encode(['items' => $items, 'cta' => $cta], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved header settings by #{$me['id']}");
json_success(['header' => header_settings()]);

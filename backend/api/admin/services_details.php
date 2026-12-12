<?php
// Services page > Service details (each service has a picture and its process steps).
// POST /api/admin/services_details.php (form data)
//   data = JSON { show, services: [{icon, tag, title, description, image, steps_title, steps: [{icon, title, description, image}]}] }
//   service_image_<s> (file), step_image_<s>_<t> (file) = new pictures. "image" in the JSON is the saved path to keep ('' = none).
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/home.php';
require_once __DIR__ . '/../../helpers/services_page.php';
require_once __DIR__ . '/../../helpers/upload.php';

api_start(['POST']);
$me = require_permission('services', 'edit');

if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_error('The upload is too large');
}
$in = json_decode((string) ($_POST['data'] ?? ''), true);
if (!is_array($in)) {
    json_error('Invalid request');
}

// Pictures already saved (only these can be kept)
$saved = [];
foreach (svc_details_settings()['services'] as $s) {
    if (!empty($s['image'])) $saved[] = $s['image'];
    foreach ($s['steps'] as $t) if (!empty($t['image'])) $saved[] = $t['image'];
}

$errors = [];
$savedIcons = [];
foreach (svc_details_settings()['services'] as $s) {
    if (!empty($s['icon_image'])) $savedIcons[] = $s['icon_image'];
    foreach ($s['steps'] as $t) if (!empty($t['icon_image'])) $savedIcons[] = $t['icon_image'];
}
// Own icon picture for one item: new upload or kept saved path
$iconPick = function (string $field, $keep, string $key) use (&$errors, $savedIcons): array {
    $file = $_FILES[$field] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        if ($e = image_error($file, 1)) $errors[$key] = $e;
        return [null, $file];
    }
    return [in_array((string) $keep, $savedIcons, true) ? (string) $keep : null, null];
};
// Checks a text value; returns it trimmed
$text = function (array $src, string $k, string $key, int $max, bool $req, string $what = 'This field is required') use (&$errors): string {
    $v = trim((string) ($src[$k] ?? ''));
    if ($req && $v === '') $errors[$key] = $what;
    elseif (mb_strlen($v) > $max) $errors[$key] = "Keep this to $max characters or less";
    return $v;
};
// Picture for one item: a new upload, or the kept saved path
$picture = function (string $field, $keep, string $key) use (&$errors, $saved): array {
    $file = $_FILES[$field] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        if ($e = image_error($file, 3)) $errors[$key] = $e;
        return [null, $file];
    }
    return [in_array((string) $keep, $saved, true) ? (string) $keep : null, null];
};

$given = is_array($in['services'] ?? null) ? array_values($in['services']) : [];
if (count($given) < 1 || count($given) > 8) {
    json_error('Add 1 to 8 services', 422);
}
$services = [];
foreach ($given as $si => $s) {
    $icon = (string) ($s['icon'] ?? '');
    if (!in_array($icon, STAT_ICONS, true)) $errors["services.$si.icon"] = 'Choose an icon';
    $row = [
        'icon'        => $icon,
        'tag'         => $text($s, 'tag', "services.$si.tag", 40, false),
        'title'       => $text($s, 'title', "services.$si.title", 80, true, 'Enter the service name'),
        'description' => $text($s, 'description', "services.$si.description", 600, true, 'Enter the description'),
        'steps_title' => $text($s, 'steps_title', "services.$si.steps_title", 60, false),
    ];
    [$row['icon_image'], $row['_iconfile']] = $iconPick("service_icon_$si", $s['icon_image'] ?? '', "services.$si.icon_image");
    [$row['image'], $row['_file']] = $picture("service_image_$si", $s['image'] ?? '', "services.$si.image");

    $steps = is_array($s['steps'] ?? null) ? array_values($s['steps']) : [];
    if (count($steps) < 1 || count($steps) > 12) {
        json_error('Each service needs 1 to 12 steps', 422);
    }
    $row['steps'] = [];
    foreach ($steps as $ti => $t) {
        $ticon = (string) ($t['icon'] ?? '');
        if (!in_array($ticon, STAT_ICONS, true)) $errors["services.$si.steps.$ti.icon"] = 'Choose an icon';
        $step = [
            'icon'        => $ticon,
            'title'       => $text($t, 'title', "services.$si.steps.$ti.title", 60, true, 'Enter the step name'),
            'description' => $text($t, 'description', "services.$si.steps.$ti.description", 250, true, 'Enter the description'),
        ];
        [$step['icon_image'], $step['_iconfile']] = $iconPick("step_icon_{$si}_{$ti}", $t['icon_image'] ?? '', "services.$si.steps.$ti.icon_image");
        [$step['image'], $step['_file']] = $picture("step_image_{$si}_{$ti}", $t['image'] ?? '', "services.$si.steps.$ti.image");
        $row['steps'][] = $step;
    }
    $services[] = $row;
}
if ($errors) {
    json_fields_error($errors);
}

// Save new pictures, then remove the ones no longer used
foreach ($services as &$s) {
    if ($s['_file']) $s['image'] = save_image($s['_file'], 'services');
    if ($s['_iconfile']) $s['icon_image'] = save_image($s['_iconfile'], 'icons');
    unset($s['_file'], $s['_iconfile']);
    foreach ($s['steps'] as &$t) {
        if ($t['_file']) $t['image'] = save_image($t['_file'], 'services');
        if ($t['_iconfile']) $t['icon_image'] = save_image($t['_iconfile'], 'icons');
        unset($t['_file'], $t['_iconfile']);
    }
    unset($t);
}
unset($s);
$kept = [];
foreach ($services as $s) {
    if ($s['image']) $kept[] = $s['image'];
    foreach ($s['steps'] as $t) if ($t['image']) $kept[] = $t['image'];
}
foreach ($saved as $old) {
    if (!in_array($old, $kept, true)) delete_media($old);
}
$keptIcons = [];
foreach ($services as $s) {
    if ($s['icon_image']) $keptIcons[] = $s['icon_image'];
    foreach ($s['steps'] as $t) if ($t['icon_image']) $keptIcons[] = $t['icon_image'];
}
foreach ($savedIcons as $old) {
    if (!in_array($old, $keptIcons, true)) delete_media($old);
}

set_setting('services_details', json_encode(['show' => !empty($in['show']), 'services' => $services], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
log_message("Saved services details by #{$me['id']}");
json_success(['details' => svc_details_settings()]);

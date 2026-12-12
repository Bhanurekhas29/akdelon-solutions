<?php
// POST /api/public/enquiry.php  (no login) - the website contact form.
// JSON { name, email?, mobile, company?, service?, comments?, website (must be empty) }
require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../helpers/db.php';
require_once __DIR__ . '/../../helpers/settings.php';
require_once __DIR__ . '/../../helpers/mailer.php';

api_start(['POST']);

$in  = json_input();
$val = fn($k) => trim((string) ($in[$k] ?? ''));

// Hidden field only bots fill in. Pretend it worked.
if ($val('website') !== '') {
    json_success(['sent' => true]);
}

$name = $val('name'); $email = $val('email'); $mobile = $val('mobile');
$company = $val('company'); $service = $val('service'); $comments = $val('comments');

$errors = [];
if ($name === '') $errors['name'] = 'Enter your name';
elseif (mb_strlen($name) > 100) $errors['name'] = 'Name is too long';
if ($mobile === '') $errors['mobile'] = 'Enter your mobile number';
elseif (!preg_match('/^\+?[0-9][0-9 \-]*$/', $mobile)) $errors['mobile'] = 'Use numbers only';
elseif (strlen($mobile) > 30) $errors['mobile'] = 'Mobile number is too long';
if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[A-Za-z]{2,}$/', $email) || strlen($email) > 150)) $errors['email'] = 'Enter a valid email address';
if (mb_strlen($company) > 150) $errors['company'] = 'Company name is too long';
if (mb_strlen($service) > 150) $errors['service'] = 'Choose a service';
if (mb_strlen($comments) > 2000) $errors['comments'] = 'Keep the comments to 2000 characters or less';
if ($errors) {
    json_fields_error($errors);
}

// Simple spam guard: at most 5 enquiries per mobile number per hour
$st = db()->prepare('SELECT COUNT(*) FROM enquiries WHERE phone = ? AND created_at > (NOW() - INTERVAL 1 HOUR)');
$st->execute([$mobile]);
if ((int) $st->fetchColumn() >= 5) {
    json_error('Too many requests. Please try again later.', 429);
}

$st = db()->prepare('INSERT INTO enquiries (name, email, phone, company, subject, message) VALUES (?, ?, ?, ?, ?, ?)');
$st->execute([$name, $email ?: null, $mobile, $company ?: null, $service ?: null, $comments]);

// Email the team (only when Email Settings are on); a mail problem never fails the enquiry
notify_enquiry(['name' => $name, 'mobile' => $mobile, 'email' => $email, 'company' => $company, 'service' => $service, 'comments' => $comments]);

json_success(['sent' => true], 201);

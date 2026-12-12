<?php
// Small SMTP sender (no libraries needed). Works with Gmail, Hostinger and other SMTP servers.

// Reads one SMTP reply (may span several lines). Returns [code, text].
function smtp_read($fp): array
{
    $text = '';
    while (($line = fgets($fp, 1024)) !== false) {
        $text .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') {
            break; // last line of the reply
        }
    }
    return [(int) substr($text, 0, 3), trim($text)];
}

// Sends a command and checks the reply code. Throws a short message on failure.
function smtp_cmd($fp, ?string $cmd, array $okCodes): string
{
    if ($cmd !== null) {
        fwrite($fp, $cmd . "\r\n");
    }
    [$code, $text] = smtp_read($fp);
    if (!in_array($code, $okCodes, true)) {
        throw new RuntimeException($text !== '' ? $text : 'No reply from the mail server');
    }
    return $text;
}

// Sends an HTML email. $cfg = saved email settings with the decrypted "password".
// Returns null when sent, or an error message.
function send_mail(array $cfg, string $to, string $subject, string $html, ?string $replyTo = null): ?string
{
    $host = $cfg['host'];
    $port = (int) $cfg['port'];
    $enc  = $cfg['encryption'];

    $fp = @stream_socket_client(($enc === 'ssl' ? 'ssl://' : 'tcp://') . "$host:$port", $errno, $errstr, 15);
    if (!$fp) {
        return "Could not connect to $host:$port ($errstr)";
    }
    stream_set_timeout($fp, 15);

    try {
        smtp_cmd($fp, null, [220]);
        $me = $_SERVER['SERVER_NAME'] ?? 'localhost';
        smtp_cmd($fp, "EHLO $me", [250]);

        if ($enc === 'tls') {
            smtp_cmd($fp, 'STARTTLS', [220]);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Could not start a secure (TLS) connection');
            }
            smtp_cmd($fp, "EHLO $me", [250]);
        }

        smtp_cmd($fp, 'AUTH LOGIN', [334]);
        smtp_cmd($fp, base64_encode($cfg['username']), [334]);
        smtp_cmd($fp, base64_encode($cfg['password']), [235]);

        smtp_cmd($fp, 'MAIL FROM:<' . $cfg['from_email'] . '>', [250]);
        smtp_cmd($fp, "RCPT TO:<$to>", [250, 251]);
        smtp_cmd($fp, 'DATA', [354]);

        // Strip line breaks from header values so nothing can be injected
        $clean = fn($v) => str_replace(["\r", "\n"], ' ', $v);
        $fromName = $cfg['from_name'] !== '' ? '=?UTF-8?B?' . base64_encode($clean($cfg['from_name'])) . '?= ' : '';
        $headers = [
            'Date: ' . date('r'),
            "From: $fromName<{$cfg['from_email']}>",
            "To: <$to>",
            'Subject: =?UTF-8?B?' . base64_encode($clean($subject)) . '?=',
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];
        $reply = $replyTo ?: ($cfg['reply_to'] ?? '');
        if ($reply !== '' && filter_var($reply, FILTER_VALIDATE_EMAIL)) {
            $headers[] = 'Reply-To: <' . $clean($reply) . '>';
        }
        $body = chunk_split(base64_encode($html), 76, "\r\n");
        fwrite($fp, implode("\r\n", $headers) . "\r\n\r\n" . $body . "\r\n.\r\n");
        smtp_cmd($fp, null, [250]);
        smtp_cmd($fp, 'QUIT', [221]);
    } catch (Throwable $e) {
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        $msg = $e->getMessage();
        if (preg_match('/^535|authentication|username and password/i', $msg)) {
            $msg .= ' (Check the email ID and password. Gmail needs an App Password.)';
        }
        return $msg;
    }
    fclose($fp);
    return null;
}

// Emails a new website enquiry to the "notify to" address from Email Settings.
// Never throws: the enquiry is already saved, so a mail problem is only logged.
// $cfg lets a test pass its own settings.
function notify_enquiry(array $e, ?array $cfg = null): void
{
    try {
        $cfg ??= email_config();
        if (empty($cfg['enabled']) || empty($cfg['notify_to']) || empty($cfg['host']) || empty($cfg['username']) || empty($cfg['password']) || empty($cfg['from_email'])) {
            return;
        }
        $h = fn($v) => nl2br(htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8'));
        $row = fn($label, $v) => '<tr><td style="padding:9px 0;width:110px;border-top:1px solid #e4e7f2;color:#6b7090;vertical-align:top;font-size:14px">' . $label
             . '</td><td style="padding:9px 0;border-top:1px solid #e4e7f2;color:#1a1c2c;vertical-align:top;font-size:14px">' . ($v !== null && $v !== '' ? $h($v) : '-') . '</td></tr>';
        $html = '<div style="background:#f1f3f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">'
              . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">'
              . '<tr><td style="background:#002789;padding:18px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
              . '<td style="color:#ffffff;font-size:16px;font-weight:bold;letter-spacing:1px">AKDELON SOLUTIONS</td>'
              . '<td align="right"><span style="background:#f28c28;color:#ffffff;font-size:12px;padding:4px 12px;border-radius:12px">New enquiry</span></td></tr></table></td></tr>'
              . '<tr><td style="height:3px;background:#f28c28;font-size:0;line-height:0">&nbsp;</td></tr>'
              . '<tr><td style="padding:22px">'
              . '<h2 style="margin:0 0 4px;font-size:18px;color:#002789">You have a new website enquiry</h2>'
              . '<p style="margin:0 0 14px;font-size:13px;color:#444654">Received on ' . date('d M Y, g:i A') . '</p>'
              . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
              . $row('Name', $e['name']) . $row('Mobile', $e['mobile']) . $row('Email', $e['email']) . $row('Company', $e['company']) . $row('Service', $e['service'])
              . '</table>'
              . '<p style="margin:16px 0 6px;font-size:14px;color:#6b7090">Comments</p>'
              . '<div style="background:#f5f7ff;border-left:3px solid #002789;padding:12px 14px;font-size:14px;color:#1a1c2c">' . ($e['comments'] !== '' ? $h($e['comments']) : '-') . '</div>'
              . '</td></tr>'
              . '<tr><td style="background:#f8f9fd;padding:14px 22px;text-align:center;font-size:12px;color:#7a7f99">Sent automatically by your website.' . (!empty($e['email']) ? ' Reply to this email to answer the visitor.' : '') . '</td></tr>'
              . '</table></div>';
        // Line breaks in the subject would let a visitor add mail headers
        $name = preg_replace('/[\r\n]+/', ' ', (string) $e['name']);
        if ($error = send_mail($cfg, $cfg['notify_to'], 'New website enquiry from ' . $name, $html, !empty($e['email']) ? (string) $e['email'] : null)) {
            log_message("Enquiry email failed: $error");
        }
    } catch (Throwable $t) {
        log_message('Enquiry email failed: ' . $t->getMessage());
    }
}

<?php
// Writes simple lines to logs/app.log
require_once __DIR__ . '/../config/config.php';

function log_message(string $message, string $level = 'INFO'): void
{
    $line = '[' . date('Y-m-d H:i:s') . "] $level: $message" . PHP_EOL;
    @file_put_contents(LOG_PATH . '/app.log', $line, FILE_APPEND);
}

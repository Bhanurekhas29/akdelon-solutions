<?php
// JSON response, CORS and request helpers.
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/logger.php';

// Call at the top of every endpoint
function api_start(array $methods = ['GET']): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: ' . FRONTEND_ORIGIN);
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: ' . implode(', ', $methods) . ', OPTIONS');

    // Browser pre-check request
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    if (!in_array($_SERVER['REQUEST_METHOD'], $methods, true)) {
        json_error('Method not allowed', 405);
    }
    // Hide raw PHP errors, log them instead
    set_exception_handler(function (Throwable $e) {
        log_message($e->getMessage(), 'ERROR');
        json_error(APP_ENV === 'development' ? $e->getMessage() : 'Server error', 500);
    });
}

function json_success($data = [], int $code = 200): void
{
    http_response_code($code);
    echo json_encode(['success' => true, 'data' => $data]);
    exit;
}

function json_error(string $message, int $code = 400): void
{
    http_response_code($code);
    echo json_encode(['success' => false, 'message' => $message]);
    exit;
}

// Validation errors per field: { errors: { field: "message" } }
function json_fields_error(array $errors, int $code = 422): void
{
    http_response_code($code);
    echo json_encode(['success' => false, 'message' => 'Please fix the errors below', 'errors' => $errors]);
    exit;
}

// Read the JSON request body as an array
function json_input(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

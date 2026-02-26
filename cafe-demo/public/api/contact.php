<?php
/**
 * Contact Form API Endpoint
 * Follows CODE_STANDARDS_PHP.md security standards
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    http_response_code(200);
    exit(json_encode(['status' => 'ok']));
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode(['error' => 'Method Not Allowed']));
}

// Load environment variables
$envFile = __DIR__ . '/../../.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos($line, '=') !== false && strpos($line, '#') === false) {
            list($key, $value) = explode('=', $line, 2);
            $_ENV[trim($key)] = trim($value);
        }
    }
}

// Error handling
set_error_handler(function ($errno, $errstr, $errfile, $errline) {
    error_log("[Claude Café] Error: $errstr in $errfile on line $errline");
    http_response_code(500);
    exit(json_encode(['error' => 'An error occurred. Please try again later.']));
});

try {
    // Get request body
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        throw new Exception('Invalid JSON');
    }

    // Load Validator class
    require_once __DIR__ . '/../lib/Validator.php';
    use CaffDemo\Lib\Validator;

    // Validate input
    $validator = new Validator($input);
    $validator
        ->required('name', 'お名前')
        ->required('email', 'メールアドレス')
        ->email('email', 'メールアドレス')
        ->required('message', 'メッセージ')
        ->minLength('message', 10, 'メッセージ');

    if ($validator->fails()) {
        http_response_code(422);
        exit(json_encode([
            'status' => 'error',
            'errors' => $validator->errors()
        ]));
    }

    // Sanitize input
    $name = Validator::sanitize($input['name'] ?? '', 'string');
    $email = Validator::sanitize($input['email'] ?? '', 'email');
    $message = Validator::sanitize($input['message'] ?? '', 'string');

    // CSRF token validation (placeholder)
    // In production, validate CSRF token from form

    // Rate limiting (placeholder)
    // In production, implement IP-based rate limiting

    // Store contact message (placeholder)
    // Log the contact request
    error_log("[Claude Café] Contact form submitted - Name: {$name}, Email: {$email}");

    // Send email (placeholder)
    // In production, send actual email

    // Return success response
    http_response_code(200);
    exit(json_encode([
        'status' => 'success',
        'message' => 'ご送信ありがとうございます。後ほど確認させていただきます。'
    ]));

} catch (Exception $exception) {
    error_log("[Claude Café] Exception: " . $exception->getMessage());
    http_response_code(500);
    exit(json_encode([
        'status' => 'error',
        'message' => 'エラーが発生しました。後ほど再度お試しください。'
    ]));
}

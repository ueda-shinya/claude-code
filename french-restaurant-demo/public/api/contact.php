<?php
declare(strict_types=1);

/**
 * Le Jardin Français — Contact / Reservation API
 * POST /api/contact.php
 * Accepts JSON body, returns JSON response.
 */

// Security headers
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Load Validator (path relative to project root via autoload or direct require)
$validatorPath = dirname(__DIR__, 2) . '/src/php/lib/Validator.php';
if (file_exists($validatorPath)) {
    require_once $validatorPath;
}

// Parse JSON body
$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid request format.']);
    exit;
}

// Validate
if (class_exists('Validator')) {
    $validator = new Validator($data);
    $validator
        ->required('name', 'お名前')
        ->minLength('name', 2, 'お名前')
        ->maxLength('name', 50, 'お名前')
        ->required('email', 'メールアドレス')
        ->email('email', 'メールアドレス');

    if ($validator->fails()) {
        http_response_code(422);
        echo json_encode([
            'success' => false,
            'message' => $validator->firstError(),
            'errors'  => $validator->errors(),
        ]);
        exit;
    }

    // Sanitize inputs
    $name    = $validator->sanitize((string)($data['name'] ?? ''), 'string');
    $email   = $validator->sanitize((string)($data['email'] ?? ''), 'email');
    $date    = $validator->sanitize((string)($data['date'] ?? ''), 'string');
    $time    = $validator->sanitize((string)($data['time'] ?? ''), 'string');
    $guests  = $validator->sanitize((string)($data['guests'] ?? ''), 'int');
    $message = $validator->sanitize((string)($data['message'] ?? ''), 'string');
} else {
    // Fallback sanitization without Validator class
    $name    = htmlspecialchars(trim((string)($data['name'] ?? '')), ENT_QUOTES, 'UTF-8');
    $email   = filter_var(trim((string)($data['email'] ?? '')), FILTER_SANITIZE_EMAIL);
    $date    = htmlspecialchars(trim((string)($data['date'] ?? '')), ENT_QUOTES, 'UTF-8');
    $time    = htmlspecialchars(trim((string)($data['time'] ?? '')), ENT_QUOTES, 'UTF-8');
    $guests  = (int)($data['guests'] ?? 0);
    $message = htmlspecialchars(trim((string)($data['message'] ?? '')), ENT_QUOTES, 'UTF-8');

    if (empty($name) || empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'お名前とメールアドレスは必須です。']);
        exit;
    }
}

// In a real application: send email or save to DB.
// Demo: simply return success.

// Log to file (demo only — disable in production)
$logDir  = dirname(__DIR__, 2) . '/storage/logs';
$logFile = $logDir . '/reservations.log';
if (is_dir($logDir) || mkdir($logDir, 0755, true)) {
    $entry = date('Y-m-d H:i:s') . ' | ' . $name . ' | ' . $email
           . ' | ' . $date . ' ' . $time . ' | ' . $guests . '名' . PHP_EOL;
    file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);
}

http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'ご予約リクエストを受け付けました。2営業日以内にご連絡いたします。',
]);

<?php
/**
 * Database Configuration
 * Follows CODE_STANDARDS_PHP.md
 */

// Environment variables
$dbHost = $_ENV['DB_HOST'] ?? 'localhost';
$dbPort = $_ENV['DB_PORT'] ?? 3306;
$dbName = $_ENV['DB_DATABASE'] ?? 'cafe_demo';
$dbUsername = $_ENV['DB_USERNAME'] ?? 'root';
$dbPassword = $_ENV['DB_PASSWORD'] ?? '';

// Build DSN (Data Source Name)
$dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";

// PDO Options
$options = [
    \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
    \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
    \PDO::ATTR_EMULATE_PREPARES => false,
];

// Create PDO connection
try {
    $pdo = new \PDO($dsn, $dbUsername, $dbPassword, $options);
    error_log('[Claude Café] Database connected successfully');
} catch (\PDOException $exception) {
    error_log('[Claude Café] Database connection error: ' . $exception->getMessage());
    http_response_code(500);
    die('Database connection failed. Please try again later.');
}

// Verify connection
if (!$pdo) {
    error_log('[Claude Café] Failed to initialize database connection');
    http_response_code(500);
    die('Database connection failed.');
}

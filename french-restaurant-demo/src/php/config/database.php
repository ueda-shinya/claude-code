<?php
declare(strict_types=1);

/**
 * Database connection configuration.
 * Uses PDO with environment variables for credentials.
 *
 * Usage:
 *   require_once __DIR__ . '/database.php';
 *   $pdo = getPdo();
 */

function getPdo(): PDO
{
    $host     = getenv('DB_HOST')     ?: 'localhost';
    $port     = getenv('DB_PORT')     ?: '3306';
    $database = getenv('DB_DATABASE') ?: 'lejardin';
    $username = getenv('DB_USERNAME') ?: 'root';
    $password = getenv('DB_PASSWORD') ?: '';

    $dsn = "mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4";

    return new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
}

# PHP / バックエンド コーディング基準

## 概要

claude-code プロジェクトにおける PHP（8.1+）実装の基準です。
セキュリティ・パフォーマンス・保守性を重視します。

---

## ファイル構成・命名規則

### ファイル・ディレクトリ
```
src/php/
├── api/              # API エンドポイント
│   ├── contact.php
│   ├── users.php
│   └── posts.php
├── config/           # 設定ファイル
│   ├── database.php
│   ├── email.php
│   └── security.php
├── lib/              # 再利用可能なライブラリ
│   ├── Database.php
│   ├── Security.php
│   ├── Email.php
│   ├── Logger.php
│   └── Validator.php
├── middleware/       # ミドルウェア
│   ├── AuthMiddleware.php
│   ├── CorsMiddleware.php
│   └── ErrorHandler.php
├── models/           # モデル・ビジネスロジック
│   ├── User.php
│   ├── Contact.php
│   └── Post.php
├── routes/           # ルーティング定義
│   └── api.php
└── logs/             # ログファイル
    ├── error.log
    ├── access.log
    └── security.log
```

### クラス・関数命名
```php
// ✅ クラスは PascalCase
class UserController {}
class ValidationService {}
class DatabaseConnection {}

// ✅ 関数・メソッドは camelCase
public function getUserById($id) {}
private function validateEmail($email) {}

// ✅ 定数は UPPER_SNAKE_CASE
const MAX_RETRIES = 3;
const API_TIMEOUT = 30;

// ❌ 避ける
class user_controller {}  // snake_case
function get_user_by_id() {}  // snake_case
```

---

## PHP コーディング基準（PSR-12）

### インデント・フォーマット
```php
<?php

// ✅ 2 スペース のインデント
class UserService {
  private $db;

  public function __construct(PDO $db) {
    $this->db = $db;
  }

  public function getUserById($id) {
    $query = 'SELECT * FROM users WHERE id = :id';
    $stmt = $this->db->prepare($query);
    $stmt->execute([':id' => $id]);
    
    return $stmt->fetch(PDO::FETCH_ASSOC);
  }
}

// ✅ Opening Brace は同じ行
if ($condition) {
  echo 'True';
} else {
  echo 'False';
}
```

### PHP タグ・エンコーディング
```php
// ✅ 推奨: 完全な開き・閉じタグ
<?php
// コード

// ✅ 短縮タグは避ける（ホスティング環境によって無効）
<? echo 'test'; ?>

// ✅ ファイル末尾（エスケープシーケンス防止）
<?php
// コード
// 閉じタグなし（EOF で自動に）
```

---

## データベース操作

### PDO を使用（SQL インジェクション対策）
```php
<?php

// ✅ プリペアードステートメント（必須）
$query = 'SELECT * FROM users WHERE email = :email AND active = 1';
$stmt = $pdo->prepare($query);
$stmt->execute([':email' => $email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// ❌ 直接 SQL（危険）
$query = "SELECT * FROM users WHERE email = '$email'";  // SQL インジェクション脆弱性
$result = $pdo->query($query);
```

### クラスベースの DB 操作
```php
<?php

class Database {
  private $pdo;

  public function __construct(PDO $pdo) {
    $this->pdo = $pdo;
  }

  /**
   * ユーザーを ID で取得
   * @param int $id
   * @return array|null
   * @throws Exception
   */
  public function getUserById($id) {
    if (!is_int($id) || $id <= 0) {
      throw new Exception('Invalid user ID');
    }

    try {
      $query = 'SELECT * FROM users WHERE id = :id';
      $stmt = $this->pdo->prepare($query);
      $stmt->execute([':id' => $id]);
      
      return $stmt->fetch(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
      throw new Exception('Database query failed: ' . $e->getMessage());
    }
  }

  /**
   * ユーザーを作成
   * @param array $data ['email', 'password', 'name']
   * @return int 新しいユーザー ID
   */
  public function createUser($data) {
    try {
      $query = 'INSERT INTO users (email, password_hash, name, created_at) 
                VALUES (:email, :password, :name, NOW())';
      $stmt = $this->pdo->prepare($query);
      $stmt->execute([
        ':email' => $data['email'],
        ':password' => password_hash($data['password'], PASSWORD_BCRYPT),
        ':name' => $data['name'],
      ]);

      return $this->pdo->lastInsertId();
    } catch (PDOException $e) {
      throw new Exception('Failed to create user: ' . $e->getMessage());
    }
  }
}
```

---

## セキュリティ対策

### XSS（Cross-Site Scripting）対策
```php
<?php

// ❌ 危険: ユーザー入力をそのまま出力
echo $_GET['search'];

// ✅ htmlspecialchars で エスケープ
echo htmlspecialchars($_GET['search'], ENT_QUOTES, 'UTF-8');

// ✅ 関数化
function escape($text) {
  return htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
}

echo escape($_GET['search']);
```

### CSRF（Cross-Site Request Forgery）対策
```php
<?php

// ✅ トークン生成
if (!isset($_SESSION['csrf_token'])) {
  $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// フォームに埋め込み
?>
<form method="POST">
  <input type="hidden" name="csrf_token" value="<?php echo escape($_SESSION['csrf_token']); ?>">
  ... form fields ...
</form>

<?php

// POSTリクエスト時にトークン検証
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'] ?? '')) {
    http_response_code(403);
    die('CSRF token validation failed');
  }
  
  // フォーム処理続行
}
```

### SQL インジェクション対策
```php
<?php

// ❌ 危険
$id = $_GET['id'];
$result = $pdo->query("SELECT * FROM users WHERE id = $id");

// ✅ プリペアードステートメント
$stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id');
$stmt->execute([':id' => $_GET['id']]);
```

### パスワードハッシング
```php
<?php

// ✅ 推奨: password_hash & password_verify
$hashedPassword = password_hash($_POST['password'], PASSWORD_BCRYPT);

// DB に保存
$stmt = $pdo->prepare('INSERT INTO users (email, password_hash) VALUES (:email, :password)');
$stmt->execute([
  ':email' => $_POST['email'],
  ':password' => $hashedPassword,
]);

// 認証時に検証
$stmt = $pdo->prepare('SELECT password_hash FROM users WHERE email = :email');
$stmt->execute([':email' => $_POST['email']]);
$user = $stmt->fetch();

if ($user && password_verify($_POST['password'], $user['password_hash'])) {
  // ログイン成功
  $_SESSION['user_id'] = $user['id'];
} else {
  // ログイン失敗
  http_response_code(401);
  die('Invalid email or password');
}
```

---

## フォーム・入力バリデーション

### バリデーションクラス
```php
<?php

class Validator {
  private $errors = [];

  /**
   * メールアドレスを検証
   * @param string $email
   * @return bool
   */
  public function validateEmail($email) {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
      $this->errors['email'] = 'Invalid email format';
      return false;
    }
    return true;
  }

  /**
   * パスワードの強度を検証
   * @param string $password
   * @return bool
   */
  public function validatePassword($password) {
    if (strlen($password) < 8) {
      $this->errors['password'] = 'Password must be at least 8 characters';
      return false;
    }
    if (!preg_match('/[A-Z]/', $password)) {
      $this->errors['password'] = 'Password must contain uppercase letter';
      return false;
    }
    if (!preg_match('/[0-9]/', $password)) {
      $this->errors['password'] = 'Password must contain digit';
      return false;
    }
    return true;
  }

  /**
   * 登録フォームを検証
   * @param array $data
   * @return bool
   */
  public function validateSignUp($data) {
    $this->errors = [];
    
    $this->validateEmail($data['email'] ?? '');
    $this->validatePassword($data['password'] ?? '');
    
    if (empty($data['name'])) {
      $this->errors['name'] = 'Name is required';
    }
    
    return empty($this->errors);
  }

  public function getErrors() {
    return $this->errors;
  }
}

// 使用
$validator = new Validator();
if ($validator->validateSignUp($_POST)) {
  // 登録処理
} else {
  $errors = $validator->getErrors();
  // エラー表示
}
```

---

## エラーハンドリング

### 例外処理
```php
<?php

try {
  $userId = (int)$_GET['id'] ?? 0;
  
  if ($userId <= 0) {
    throw new InvalidArgumentException('Invalid user ID');
  }

  $user = $userService->getUserById($userId);
  
  if (!$user) {
    throw new Exception('User not found', 404);
  }

  echo json_encode($user);
  
} catch (InvalidArgumentException $e) {
  http_response_code(400);
  echo json_encode(['error' => $e->getMessage()]);
  
} catch (Exception $e) {
  http_response_code($e->getCode() ?: 500);
  echo json_encode(['error' => 'Internal server error']);
  
  // ログに詳細を記録
  error_log('API Error: ' . $e->getMessage());
  
}
```

### グローバルエラーハンドラ
```php
<?php

set_error_handler(function ($errno, $errstr, $errfile, $errline) {
  $message = "{$errstr} in {$errfile}:{$errline}";
  error_log($message);
  
  // ユーザーにはエラーを出さない
  http_response_code(500);
  echo json_encode(['error' => 'Internal server error']);
});

set_exception_handler(function ($exception) {
  error_log('Uncaught Exception: ' . $exception->getMessage());
  http_response_code(500);
  echo json_encode(['error' => 'Internal server error']);
});
```

---

## API レスポンス形式

### JSON レスポンス
```php
<?php

// ✅ 成功時
header('Content-Type: application/json');
echo json_encode([
  'success' => true,
  'data' => [
    'id' => 1,
    'name' => 'John Doe',
    'email' => 'john@example.com',
  ],
]);

// ✅ エラー時
http_response_code(400);
echo json_encode([
  'success' => false,
  'error' => [
    'code' => 'VALIDATION_ERROR',
    'message' => 'Invalid input',
    'fields' => [
      'email' => 'Invalid email format',
    ],
  ],
]);
```

---

## ロギング

### ロギングクラス
```php
<?php

class Logger {
  private $logFile;

  public function __construct($logFile) {
    $this->logFile = $logFile;
  }

  /**
   * ログを記録
   * @param string $level ('DEBUG', 'INFO', 'WARNING', 'ERROR')
   * @param string $message
   */
  private function log($level, $message) {
    $timestamp = date('Y-m-d H:i:s');
    $logEntry = "[{$timestamp}] [{$level}] {$message}\n";
    error_log($logEntry, 3, $this->logFile);
  }

  public function debug($message) { $this->log('DEBUG', $message); }
  public function info($message) { $this->log('INFO', $message); }
  public function warning($message) { $this->log('WARNING', $message); }
  public function error($message) { $this->log('ERROR', $message); }
}

// 使用
$logger = new Logger('logs/app.log');
$logger->info('User login: user_id=' . $userId);
$logger->error('Database connection failed');
```

---

## テスト

PHPUnit でテストを記述：

```php
<?php

use PHPUnit\Framework\TestCase;

class ValidatorTest extends TestCase {
  private $validator;

  protected function setUp(): void {
    $this->validator = new Validator();
  }

  public function testValidEmailFormat() {
    $this->assertTrue($this->validator->validateEmail('test@example.com'));
  }

  public function testInvalidEmailFormat() {
    $this->assertFalse($this->validator->validateEmail('invalid-email'));
  }

  public function testPasswordStrength() {
    $this->assertTrue($this->validator->validatePassword('Secure123'));
    $this->assertFalse($this->validator->validatePassword('weak'));
  }
}
```

実行：
```bash
phpunit --configuration phpunit.xml
```

---

## コードレビューチェックリスト

- [ ] SQL クエリは PDO プリペアードステートメント か
- [ ] ユーザー入力は htmlspecialchars/filter_var でエスケープ か
- [ ] CSRF トークン検証がある か（POST/PUT/DELETE）
- [ ] パスワードは password_hash でハッシング か
- [ ] エラーハンドリング（try-catch）がある か
- [ ] 関数に JSDoc/PHPDoc コメントがある か
- [ ] 本番環境で エラーメッセージに機密情報が含まれていない か（ログのみ）
- [ ] SQL エラーが ユーザーに表示されていない か

---

## 参考資料

- [PHP 8.1 Manual](https://www.php.net/manual/en/index.php)
- [PSR-12 Style Guide](https://www.php-fig.org/psr/psr-12/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [PDO Documentation](https://www.php.net/manual/en/class.pdo.php)

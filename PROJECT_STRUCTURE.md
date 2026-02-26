# プロジェクト構造・ディレクトリテンプレート

## 推奨ディレクトリ構成

```
project-name/
│
├── README.md                          # プロジェクト概要
├── .env.example                       # 環境変数テンプレート
├── .gitignore                         # Git除外ファイル
│
├── docs/                              # ドキュメント
│   ├── REQUIREMENTS.md                # 要件定義書
│   ├── DESIGN_GUIDE.md                # デザインガイドライン
│   ├── API_SPEC.md                    # API仕様書
│   ├── DEPLOYMENT.md                  # デプロイメント手順
│   ├── ADMIN_MANUAL.md                # 管理者マニュアル
│   └── TROUBLESHOOT.md                # トラブルシューティング
│
├── public/                            # Web公開ディレクトリ
│   ├── index.html                     # ホームページ
│   ├── css/
│   │   ├── style.css                  # メインスタイルシート
│   │   ├── responsive.css             # レスポンシブスタイル
│   │   └── variables.css              # CSS変数・デザイントークン
│   ├── js/
│   │   ├── main.js                    # メインスクリプト
│   │   ├── components.js              # コンポーネント群
│   │   ├── utils.js                   # ユーティリティ関数
│   │   └── vendor/                    # 外部ライブラリ
│   ├── images/
│   │   ├── common/                    # 共通画像
│   │   ├── pages/                     # ページ別画像
│   │   ├── icons/                     # アイコン
│   │   ├── svgs/                      # SVGファイル
│   │   └── og-images/                 # OGP画像
│   ├── fonts/
│   │   └── [フォントファイル]
│   ├── sitemap.xml                    # XMLサイトマップ
│   ├── robots.txt                     # ロボットテキスト
│   └── .htaccess                      # Apache設定（ホスティング用）
│
├── src/                               # ソースコード（開発用）
│   ├── php/
│   │   ├── api/
│   │   │   ├── contact.php            # お問い合わせAPI
│   │   │   ├── reservation.php        # 予約API（必要時）
│   │   │   └── common.php             # 共通API処理
│   │   ├── lib/
│   │   │   ├── db.php                 # データベース接続
│   │   │   ├── security.php           # セキュリティ関数
│   │   │   ├── email.php              # メール送信関数
│   │   │   ├── validation.php         # バリデーション関数
│   │   │   └── utils.php              # ユーティリティ関数
│   │   ├── config/
│   │   │   ├── database.php           # DB設定
│   │   │   ├── email.php              # メール設定
│   │   │   └── app.php                # アプリケーション設定
│   │   ├── middleware/
│   │   │   ├── cors.php               # CORS対応
│   │   │   ├── auth.php               # 認証（必要時）
│   │   │   └── errorhandler.php       # エラーハンドリング
│   │   ├── models/
│   │   │   ├── User.php               # ユーザーモデル（必要時）
│   │   │   ├── Contact.php            # お問い合わせモデル
│   │   │   └── Post.php               # ブログモデル（必要時）
│   │   └── logs/
│   │       ├── error.log              # エラーログ
│   │       ├── access.log             # アクセスログ
│   │       └── security.log           # セキュリティログ
│   │
│   └── js/
│       ├── components/
│       │   ├── header.js
│       │   ├── footer.js
│       │   ├── nav.js
│       │   ├── slider.js
│       │   ├── modal.js
│       │   └── form.js
│       ├── utils/
│       │   ├── ajax.js
│       │   ├── dom.js
│       │   ├── validation.js
│       │   └── storage.js
│       └── pages/
│           ├── index.js
│           ├── about.js
│           ├── contact.js
│           └── blog.js
│
├── config/                            # 設定ファイル
│   ├── webpack.config.js              # Webpack設定（ビルド用）
│   ├── .eslintrc.json                 # ESLint設定
│   └── .prettierrc                    # Prettier設定
│
├── tests/                             # テストファイル
│   ├── unit/
│   │   ├── contact-api.test.php
│   │   ├── validation.test.php
│   │   └── security.test.php
│   ├── e2e/
│   │   ├── homepage.test.js
│   │   ├── contact-form.test.js
│   │   └── responsive.test.js
│   └── fixtures/
│       ├── test-data.php
│       └── mock-responses.json
│
├── build/                             # ビルド出力（.gitignoreに追加）
│   └── [生成ファイル]
│
├── wordpress/                         # WordPress対応時のみ
│   └── themes/
│       └── custom-theme/
│           ├── index.php
│           ├── header.php
│           ├── footer.php
│           ├── single.php
│           ├── archive.php
│           ├── functions.php
│           ├── style.css
│           └── screenshot.png
│
├── .github/                           # GitHub設定
│   ├── workflows/
│   │   ├── test.yml                   # 自動テスト
│   │   └── deploy.yml                 # 自動デプロイ
│   └── ISSUE_TEMPLATE/
│       └── bug_report.md
│
└── scripts/                           # スクリプト・ユーティリティ
    ├── deploy.sh                      # デプロイスクリプト
    ├── backup.sh                      # バックアップスクリプト
    ├── setup.sh                       # セットアップスクリプト
    └── database-migration.php         # DB用スクリプト
```

---

## ファイル説明・重要ポイント

### public/ ディレクトリ（⚠️ Web公開）

**重要**: このディレクトリ直下が Web のルートになります。

```
public/
├── index.html                         # ホームページ
├── about.html                         # 会社概要
├── services.html                      # サービス
├── contact.html                       # お問い合わせ
└── css/, js/, images/, fonts/
```

**ナビゲーション構造例**:
```html
<!-- public/index.html -->
<nav>
  <a href="/">Home</a>
  <a href="/about.html">About</a>
  <a href="/services.html">Services</a>
  <a href="/contact.html">Contact</a>
</nav>
```

---

### src/php/ ディレクトリ（非公開）

⚠️ **重要**: このディレクトリは **public/ の外**に配置します。

```
project-name/
├── public/           ← Web公開
├── src/php/          ← サーバー側のみアクセス可
│   ├── api/
│   ├── lib/
│   ├── config/
│   └── models/
└── ...
```

**理由**:
- 直接アクセス無し（セキュリティ）
- 認証情報・パスワード露出なし
- API通じてのみアクセス

**API呼び出し例**:
```javascript
// public/js/main.js
fetch('/api/contact.php', {
  method: 'POST',
  data: { name: '太郎', email: 'example@test.com' }
})
```

```php
// src/php/api/contact.php
<?php
require_once('../config/database.php');
require_once('../lib/validation.php');
require_once('../lib/email.php');

// 処理...
?>
```

---

### logs/ ディレクトリ

```
src/php/logs/
├── error.log        # PHP エラー
├── access.log       # アクセスログ
└── security.log     # セキュリティ事象（ログイン失敗等）
```

**Apache .htaccess 設定**:
```apache
# public/.htaccess
# logs へのアクセス禁止
<FilesMatch "\.log$">
  Deny from all
</FilesMatch>
```

---

### .gitignore テンプレート

```
# 環境変数
.env
.env.local

# ビルド出力
/build
/dist
node_modules/

# 依存関係
vendor/
composer.lock

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# ログ
*.log
/src/php/logs/*
!src/php/logs/.gitkeep

# アップロードファイル
/public/uploads/*
!public/uploads/.gitkeep

# テンポラリ
tmp/
temp/
cache/

# DB
*.sqlite
*.db

# その他
.env.example (提出する)
```

---

## 環境変数テンプレート (.env.example)

```env
# .env.example ← これをリポジトリに提出
# .env ← これは .gitignore に追加（ローカルのみ）

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=website_db
DB_PORT=3306

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Application
APP_URL=http://localhost:8000
APP_ENV=development
APP_DEBUG=true

# API Keys
CONTACT_FORM_TOKEN=your-secret-token

# Security
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
SECRET_KEY=your-random-secret-key
```

**使用方法**:
```bash
cp .env.example .env
# .env を編集（秘密情報入力）
```

---

## PHP ファイル構造例

### src/php/lib/security.php

```php
<?php
/**
 * セキュリティ関連関数
 */

// CSRF トークン生成
function generateCSRFToken() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

// CSRF トークン検証
function validateCSRFToken($token) {
    return isset($_SESSION['csrf_token']) &&
           hash_equals($_SESSION['csrf_token'], $token);
}

// XSS 対策（HTML エスケープ）
function sanitizeOutput($data) {
    return htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
}

// SQL インジェクション対策（プリペアドステートメント）
function safeQuery($pdo, $sql, $params = []) {
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}
?>
```

### src/php/api/contact.php

```php
<?php
header('Content-Type: application/json');
require_once('../config/app.php');
require_once('../lib/validation.php');
require_once('../lib/security.php');
require_once('../lib/email.php');

try {
    // CSRF検証
    $token = $_POST['csrf_token'] ?? $_GET['csrf_token'] ?? '';
    if (!validateCSRFToken($token)) {
        throw new Exception('CSRF token invalid');
    }

    // 入力値取得 & バリデーション
    $name = sanitizeOutput($_POST['name'] ?? '');
    $email = $_POST['email'] ?? '';

    if (!validateEmail($email)) {
        throw new Exception('Invalid email format');
    }

    // メール送信
    sendEmail($email, $name);

    // レスポンス
    echo json_encode(['success' => true, 'message' => 'Message sent']);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
```

### public/js/main.js

```javascript
// CSRF トークン取得
function getCSRFToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

// お問い合わせフォーム送信
async function submitContactForm(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    formData.append('csrf_token', getCSRFToken());

    try {
        const response = await fetch('/api/contact.php', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            alert('Message sent successfully!');
            e.target.reset();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// イベントバインド
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#contact-form');
    if (form) {
        form.addEventListener('submit', submitContactForm);
    }
});
```

---

## ページ構造例（HTML）

### public/index.html

```html
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="会社紹介サイト">
    <meta name="keywords" content="キーワード1, キーワード2">
    <meta name="csrf-token" content="<?php echo getCSRFToken(); ?>">

    <!-- OGP -->
    <meta property="og:title" content="会社名">
    <meta property="og:description" content="説明">
    <meta property="og:image" content="/images/og-image.jpg">
    <meta property="og:url" content="https://example.com">

    <!-- CSS -->
    <link rel="stylesheet" href="/css/style.css">
    <link rel="stylesheet" href="/css/responsive.css">

    <title>会社名 | ホームページ</title>
</head>
<body>
    <!-- ヘッダー -->
    <header>
        <nav>
            <a href="/">ホーム</a>
            <a href="/about.html">会社概要</a>
            <a href="/contact.html">お問い合わせ</a>
        </nav>
    </header>

    <!-- メインコンテンツ -->
    <main>
        <section class="hero">
            <h1>ようこそ</h1>
            <p>会社紹介文</p>
        </section>

        <section class="services">
            <h2>サービス</h2>
            <div class="card-grid">
                <!-- サービスカード -->
            </div>
        </section>
    </main>

    <!-- フッター -->
    <footer>
        <p>&copy; 2024 会社名. All rights reserved.</p>
    </footer>

    <!-- JavaScrip-->
    <script src="./js/main.js"></script>
</body>
</html>
```

---

## デプロイメント・本番環境設定

### .htaccess (Apache 環境用)

```apache
# public/.htaccess

# PHP エラー表示（開発環境のみ）
php_flag display_errors Off
php_value error_reporting E_ALL

# レスポンシブ画像用（.webp対応）
<IfModule mod_rewrite.c>
    RewriteEngine On

    # HTTPS リダイレクト
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

    # www. 付与
    RewriteCond %{HTTP_HOST} !^www\. [NC]
    RewriteRule ^(.*)$ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

    # ファイル・ディレクトリが存在しない場合は index.html へ
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^ index.html [QSA,L]
</IfModule>

# キャッシュ設定
<IfModule mod_expires.c>
    ExpiresActive On

    # 画像
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"

    # CSS/JS
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"

    # HTML
    ExpiresByType text/html "access plus 1 day"

    # デフォルト
    ExpiresDefault "access plus 2 days"
</IfModule>

# gzip 圧縮
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/json
</IfModule>

# src/ ディレクトリへのアクセス禁止
<FilesMatch "^\.">
    Deny from all
</FilesMatch>

# ログファイルへのアクセス禁止
<FilesMatch "\.log$">
    Deny from all
</FilesMatch>
```

---

## 初期セットアップスクリプト

### scripts/setup.sh

```bash
#!/bin/bash

# プロジェクトセットアップスクリプト

echo "🚀 Project Setup Started..."

# 環境変数ファイル作成
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your settings."
fi

# ディレクトリパーミッション設定
chmod 755 src/php/logs
chmod 755 public/uploads

# ログ・アップロードディレクトリの作成
touch src/php/logs/error.log
touch src/php/logs/access.log
touch src/php/logs/security.log

echo "✅ Directories created."

# データベース初期化（Mysql需要な場合）
# mysql -u root -p < database/schema.sql

echo "✅ Setup complete!"
echo "📝 Next steps:"
echo "  1. Edit .env with your database credentials"
echo "  2. Run: php -S localhost:8000 -t public"
echo "  3. Visit: http://localhost:8000"
```

---

## GitHub 自動テストワークフロー

### .github/workflows/test.yml

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      mysql:
        image: mysql:8.0
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: test_db

    steps:
    - uses: actions/checkout@v2

    - name: Setup PHP
      uses: shivammathur/setup-php@v2
      with:
        php-version: '8.0'
        extensions: mysql, pdo, pdo_mysql

    - name: Run tests
      run: |
        php vendor/bin/phpunit tests/
```

---

この構成は **スケーラブル** かつ **メンテナンス性が高い** プロジェクト構造です。

次は、**品質チェックリスト・基準** を定義します。

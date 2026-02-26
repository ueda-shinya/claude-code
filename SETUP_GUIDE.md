# 開発環境セットアップガイド

## システム要件

### OS
- Windows 10/11
- macOS 10.14+
- Ubuntu 20.04+

### 必須ソフトウェア
| ツール | バージョン | インストール |
|--------|----------|-----------|
| **Node.js** | 18.x LTS以上 | https://nodejs.org/ |
| **npm** | 9.x以上 | Node.js に同梱 |
| **Git** | 2.30+ | https://git-scm.com/ |
| **PHP** | 8.1+ | xampp または homebrew |
| **MySQL** | 8.0+ | xampp または 個別インストール |
| **VS Code** | 最新 | https://code.visualstudio.com/ |

---

## Step 1: リポジトリクローン

```bash
cd /path/to/projects
git clone <repository-url> claude-code
cd claude-code
```

---

## Step 2: Node.js/ npm 環境セットアップ

### 2-1. Node.js バージョン確認
```bash
node --version    # v18.x.x 以上
npm --version     # 9.x.x 以上
```

### 2-2. グローバルツール インストール
```bash
npm install -g @angular/cli webpack webpack-cli gulp postcss-cli
```

### 2-3. プロジェクト依存関係 インストール
```bash
npm install
```

**package.json スクリプス確認**:
```bash
npm run  # 利用可能なスクリプトを表示
```

---

## Step 3: SCSS コンパイル設定

### Option A: Webpack を使用（推奨）

**webpack.config.js** 作成:
```javascript
// config/webpack.config.js
const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  mode: 'development',
  entry: './src/scss/style.scss',
  output: {
    path: path.resolve(__dirname, '../public/css'),
    filename: 'style.css',
  },
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          'postcss-loader',
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'style.css',
    }),
  ],
};
```

**package.json スクリプス**:
```json
{
  "scripts": {
    "scss:dev": "webpack --config config/webpack.config.js --watch",
    "scss:prod": "webpack --config config/webpack.config.js --mode production",
    "dev": "npm run scss:dev",
    "build": "npm run scss:prod"
  }
}
```

**開発時の実行**:
```bash
npm run dev  # watch モード（ファイル変更時に自動コンパイル）
```

### Option B: Gulp を使用

**gulpfile.js** 作成:
```javascript
const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');

gulp.task('scss', () => {
  return gulp.src('src/scss/**/*.scss')
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(gulp.dest('public/css'));
});

gulp.task('watch', () => {
  gulp.watch('src/scss/**/*.scss', gulp.series('scss'));
});

gulp.task('default', gulp.series('scss', 'watch'));
```

**実行**:
```bash
gulp  # default タスク実行（watch 開始）
```

---

## Step 4: PHP / MySQL 環境セットアップ

### 4-1. XAMPP セットアップ（Windows）

1. **XAMPP ダウンロード**: https://www.apachefriends.org/
2. **PHP バージョン確認**：PHP 8.1+
3. **Apache・MySQL スタート**（XAMPP Control Panel）

### 4-2. ローカルホスト設定

**httpd-vhosts.conf** 編集（`C:/xampp/apache/conf/extra/`）:
```apache
<VirtualHost *:80>
    ServerName claude-code.local
    DocumentRoot "C:/xampp/htdocs/claude-code/public"
    <Directory "C:/xampp/htdocs/claude-code/public">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

**hosts ファイル編集**（`C:\Windows\System32\drivers\etc\hosts`）:
```
127.0.0.1 claude-code.local
```

**Apache 再起動**后、ブラウザで `http://claude-code.local` にアクセス

### 4-3. MySQL - 初期セットアップ

```bash
# MySQL に接続
mysql -u root -p

# データベース作成
CREATE DATABASE claude_code;
USE claude_code;

# ユーザー作成（開発環境用）
CREATE USER 'claude_user'@'localhost' IDENTIFIED BY 'password_here';
GRANT ALL PRIVILEGES ON claude_code.* TO 'claude_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**config/database.php** 作成:
```php
<?php
$db_host = 'localhost';
$db_name = 'claude_code';
$db_user = 'claude_user';
$db_pass = 'password_here';
$db_charset = 'utf8mb4';

try {
    $pdo = new PDO(
        "mysql:host=$db_host;dbname=$db_name;charset=$db_charset",
        $db_user,
        $db_pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    die('Database connection error: ' . $e->getMessage());
}
?>
```

---

## Step 5: VS Code 拡張機能 インストール

推奨拡張機能:
```
- Prettier - Code formatter
- ESLint
- SCSS IntelliSense
- PHP Intelephense
- Git Graph
- Thunder Client（API テスト）
- Lighthouse（Google Lighthouse）
```

**VS Code settings.json**（`.vscode/settings.json`）:
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[php]": {
    "editor.defaultFormatter": "intelephense.intelephense"
  },
  "php.validate.executablePath": "C:\\xampp\\php\\php.exe"
}
```

---

## Step 6: ESLint / Prettier 設定

### 6-1. インストール
```bash
npm install --save-dev eslint prettier eslint-config-prettier eslint-plugin-prettier
```

### 6-2. .eslintrc.json 作成
```json
{
  "env": {
    "browser": true,
    "es2021": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "prettier"
  ],
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module"
  },
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "warn",
    "prefer-const": "warn"
  }
}
```

### 6-3. .prettierrc 作成
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

---

## Step 7: 開発サーバー起動確認

### ブラウザ確認
```bash
# ローカル開発サーバー起動
# XAMPP ターミナルで Apache スタート

# ブラウザで確認
http://claude-code.local  # WordPress 必要時
http://localhost/claude-code/public  # 標準ホスティング
```

### VS Code ターミナル確認
```bash
# Node.js / npm スクリプト確認
npm run dev   # SCSS watch 開始
npm run build # Production build

# PHP ビルトインサーバー（テスト用）
php -S localhost:8000 -t public/
```

---

## Step 8: Git セットアップ

```bash
# ユーザー情報設定
git config user.name "Your Name"
git config user.email "your.email@example.com"

# グローバル設定（オプション）
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 接続テスト
git remote -v  # origin URL 確認
```

---

## Step 9: 初期テスト実行

### ドキュメント確認
```bash
# Git ワークフロー確認
cat GIT_WORKFLOW.md

# コーディング基準確認
cat rule/flocss/FLOCSS_RULE.md
cat CODE_STANDARDS_JS.md
cat CODE_STANDARDS_PHP.md
```

### 簡易テスト
```bash
# Node.js スクリプト確認
npm --version

# PHP 確認
php --version

# SCSS コンパイル テスト
npm run build

# Apache / MySQL 接続テスト
# http://claude-code.local にアクセス → Apache 起動確認
# MySQL CLI: mysql -u claude_user -p claude_code
```

---

## トラブルシューティング

### ❌ `npm: command not found`
- **原因**: Node.js がインストールされていない
- **対応**: https://nodejs.org/ から最新 LTS をダウンロード・インストール

### ❌ SCSS コンパイルエラー
```bash
# キャッシュクリア
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### ❌ PHP MySQL 接続エラー
```bash
# XAMPP MySQL スタート確認
# ターミナル: mysql -u root -p
# password 入力（初期は空）
```

### ❌ Apache 403 Forbidden
- **原因**: DocumentRoot 権限不足
- **対応**: `httpd-vhosts.conf` の `<Directory>` に `AllowOverride All` と `Require all granted` を追加

### ❌ Prettier フォーマット適用されない
```bash
# VS Code 再起動 → Settings 確認
# .prettierrc が プロジェクト直下にあるか確認
# npm run format --write src/ で手動実行
```

---

## チェックリスト

開発開始前に確認：
- [ ] Node.js / npm インストール完了（v18+）
- [ ] Git クローン＆セットアップ完了
- [ ] SCSS コンパイル (webpack/gulp) 動作確認
- [ ] PHP 8.1+ 確認
- [ ] MySQL データベース作成・接続確認
- [ ] Apache DocumentRoot 設定完了
- [ ] VS Code 拡張機能インストール完了
- [ ] ESLint / Prettier 設定完了
- [ ] package.json スクリプス動作確認
- [ ] ローカル開発サーバー起動確認

---

## 次のステップ

1. [GIT_WORKFLOW.md](GIT_WORKFLOW.md) - Git ブランチ・コミット戦略確認
2. [CODE_STANDARDS_JS.md](CODE_STANDARDS_JS.md) - JavaScript コーディング基準確認
3. [CODE_STANDARDS_PHP.md](CODE_STANDARDS_PHP.md) - PHP セキュリティ基準確認
4. [CODE_REVIEW.md](CODE_REVIEW.md) - コードレビュープロセス確認

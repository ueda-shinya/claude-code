# デプロイメント・本番化プロセス

## デプロイメント フロー

```
Phase 5: QA テスト完了
    ↓
ステージング環境へ デプロイ
    ↓
ステージング環境 テスト・確認
    ↓
本番環境へ デプロイ（スケジュール時間）
    ↓
本番環境 ヘルスチェック
    ↓
リリース完了 & 監視
    ↓
（問題発生時） Rollback 手順実行
```

---

## ステージング環境（Pre-Production）

### 環境構成
- 本番環境と同じ構成（Apache・PHP・MySQL バージョン）
- 本番データの一部を複製（テスト用）
- 本番環境へのアクセス許可ユーザーは閲覧のみ

### デプロイ手順

#### 1. コードの最新版を取得
```bash
cd /var/www/staging/claude-code
git checkout main
git pull origin main
```

#### 2. 環境変数・設定ファイルを確認
```bash
# .env ファイル確認（本番環境との相違なし）
cat config/database.php
cat config/email.php

# API キー・シークレットが正しく設定されているか確認
```

#### 3. 依存関係・ビルド
```bash
# npm 依存関係
npm install --production
npm run build

# PHP 依存関係（Composer 使用時）
composer install --no-dev
```

#### 4. SCSS コンパイル・キャッシュクリア
```bash
# CSS ビルド
npm run build

# PHP OPcache のクリア
curl -X POST http://staging.example.com/admin/cache-clear

# CDN キャッシュのクリア（必要時）
curl -X PURGE https://cdn.example.com/css/style.css
```

#### 5. データベース マイグレーション（必要時）
```bash
php src/php/migrate.php up
```

#### 6. テスト実行
```bash
# ユニットテスト
npm run test
phpunit --configuration phpunit.xml

# E2E テスト（UI テスト）
npm run test:e2e

# パフォーマンステスト
lighthouse https://staging.example.com --output-path report.html
```

---

## 本番環境へのデプロイ

### デプロイ前チェックリスト

- [ ] ステージング環境で全テスト PASS
- [ ] PM/クライアント最終承認 取得
- [ ] デプロイ予定時刻・Rollback 計画書を共有
- [ ] バックアップ作成済み
- [ ] メンテナンス画面（Maintenance Mode）準備

### デプロイ実行（Blue-Green Deployment 推奨）

**Blue-Green Deployment** とは：
- **Blue**：現在の本番環境（稼働中）
- **Green**：新規デプロイ環境（テスト中）
- ロードバランサーを切り替えて即座にロールバック可能

```bash
# 1. Green 環境にコードを デプロイ
cd /var/www/production-green/claude-code
git checkout main
git pull origin main

# 2. 依存関係インストール
npm install --production
npm run build
composer install --no-dev

# 3. Green 環境でテスト
npm run test:smoke  # 重要な機能のみ軽くテスト

# 4. ロードバランサー切り替え（Blue → Green）
# nginx/Apache 設定変更 or ロードバランサー UI
sudo systemctl reload nginx

# 5. 本番環境確認（Green 環境）
curl -I https://example.com  # ステータス 200 確認
curl https://example.com/api/health  # API ヘルスチェック

# 6. 監視開始（エラーログ・パフォーマンス監視）
tail -f /var/log/apache2/error.log
tail -f /var/log/mysql/error.log
```

---

## 本番環境 ヘルスチェック

### API エンドポイント確認
```bash
# ヘルスチェック API
curl https://example.com/api/health

# 期待されるレスポンス
{
  "status": "ok",
  "timestamp": "2026-02-26T10:30:00Z",
  "version": "1.0.0"
}
```

### パフォーマンス確認
```bash
# Lighthouse スコア確認
lighthouse https://example.com --output-path report.html

# レスポンスタイムを保証する
curl -w "@curl-format.txt" -o /dev/null -s https://example.com
```

### エラーログ監視
```bash
# ここ1時間のエラーをチェック
tail -100 /var/log/apache2/error.log | grep "PHP Error"
tail -100 /var/log/apache2/error.log | grep "Database"
```

### キャッシュ確認
```bash
# CDN キャッシュ状態確認
curl -I https://example.com/css/style.css | grep "X-Cache"

# キャッシュヒット: X-Cache: HIT
# キャッシュミス: X-Cache: MISS
```

---

## Rollback 手順（問題発生時）

### 判定基準

以下のいずれかが発生した場合は **即座に Rollback**：
- API エラー率 > 5%
- ページロード時間 > 3秒
- CPU/メモリ使用率 > 80%
- 重大なセキュリティ脆弱性を発見

### Rollback 実行

#### Blue-Green の場合
```bash
# ロードバランサー を青に戻す
# nginx/Apache 設定変更 or LB UI
sudo systemctl reload nginx

# ヘルスチェック確認
curl -I https://example.com  # ステータス 200
```

#### Git Rollback の場合
```bash
# 1. 前のコミットに戻す
cd /var/www/production/claude-code
git log --oneline | head -10  # 前のコミット確認

# 2. 指定コミットにリセット
git reset --hard <commit-hash>

# 3. 本番環境再起動
sudo systemctl restart apache2
sudo systemctl restart php-fpm

# 4. キャッシュクリア
curl -X POST https://example.com/admin/cache-clear

# 5. ヘルスチェック
curl https://example.com/api/health
```

---

## 本番運用ガイドライン

### 定期メンテナンス

**セキュリティアップデート**
```bash
# 月1回。セキュリティパッチを適用
sudo apt update && sudo apt upgrade -y  # Ubuntu/Debian
brew upgrade  # macOS
```

**バックアップ**
```bash
# 日単位のバックアップ
mysqldump -u root -p claude_code > backup_$(date +%Y%m%d).sql

# S3/クラウドストレージへコピー
aws s3 cp backup_20260226.sql s3://backups/
```

**ログローテーション**
```bash
# logrotate 設定（/etc/logrotate.d/claude-code）
/var/log/apache2/claude-code/error.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    postrotate
        systemctl reload apache2
    endscript
}
```

### 監視・アラート

**Monitoring Tools**
- **Uptime**: pingdom/Uptime Robot（サイト稼働確認）
- **Performance**: GTmetrix/Lighthouse（定期的に実行）
- **Logs**: Sentry/CloudWatch（エラー自動検出）
- **Security**: OWASP ZAP / Burp Suite（定期セキュリティスキャン）

**アラート通知**
- Slack/Email で 重大エラー・セキュリティ警告を受け取る

---

## 本番環境 セキュリティ設定

### HTTPS・セキュリティヘッダー
```apache
# .htaccess または Apache 設定ファイル

# HTTPS 強制
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>

# セキュリティヘッダー
<IfModule mod_headers.c>
    # HSTS (HTTP Strict Transport Security)
    Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
    
    # コンテンツセキュリティポリシー
    Header set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
    
    # X-Frame-Options (クリックジャック対策)
    Header set X-Frame-Options "SAMEORIGIN"
    
    # X-Content-Type-Options
    Header set X-Content-Type-Options "nosniff"
</IfModule>
```

### PHP セキュリティ設定（php.ini）
```ini
; 危険な関数を無効化
disable_functions = exec, passthru, system, shell_exec, proc_open, popen, curl_exec, eval

; ファイルアップロード制限
upload_max_filesize = 10M
post_max_size = 10M

; セッションセキュリティ
session.cookie_httponly = On
session.cookie_secure = On
session.use_only_cookies = On
```

---

## トラブルシューティング

### ❌ デプロイ後 500 エラー

**原因チェック**
```bash
# PHP エラーログ確認
tail -50 /var/log/apache2/error.log

# MySQL 接続確認
mysql -u root -p -e "USE claude_code; SELECT 1"

# ファイル権限確認
ls -la /var/www/production/claude-code/src/php/logs/
chmod 755 /var/www/production/claude-code/src/php/logs/
```

### ❌ CORS エラー（API 呼び出し失敗）

```php
// src/php/middleware/CorsMiddleware.php
header('Access-Control-Allow-Origin: https://example.com');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
```

### ❌ CSS/JS が古いバージョン（キャッシュ問題）

```html
<!-- キャッシュバスタ付きファイル名 -->
<link rel="stylesheet" href="/css/style.css?v=<?php echo filemtime('public/css/style.css'); ?>">
<script src="/js/main.js?v=<?php echo filemtime('public/js/main.js'); ?>"></script>
```

---

## チェックリスト

### デプロイ前
- [ ] ステージング環境で全テスト PASS
- [ ] バックアップ作成済み
- [ ] Rollback 計画書作成済み
- [ ] PM/クライアント承認 取得
- [ ] メンテナンス画面テスト完了

### デプロイ実行中
- [ ] 本番環境コード デプロイ完了
- [ ] キャッシュクリア完了
- [ ] ヘルスチェック実行中

### デプロイ直後
- [ ] API エラー率 < 1%
- [ ] ページロード時間 < 2秒
- [ ] CPU/メモリ正常
- [ ] エラーログに新規エラーなし
- [ ] ユーザーからの問題報告なし（30分）

### 数時間後
- [ ] Lighthouse スコア 80+
- [ ] セキュリティスキャン OK
- [ ] ログトレンド異常なし

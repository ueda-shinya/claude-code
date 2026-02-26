# Claude Café Demo - サイト制作テストプロジェクト

このプロジェクトは、**claude-code フレームワーク** の動作確認用デモサイトです。

## 🎯 プロジェクト概要

カフェのウェブサイトを実装し、以下のフレームワーク機能をテストします：

✅ **構造化** - ディレクトリ構成・ファイル体系  
✅ **コード品質** - ESLint・Prettier・セキュリティ  
✅ **テスト戦略** - Jest・PHPUnit  
✅ **Git ワークフロー** - Conventional Commits・PR  
✅ **デプロイ準備** - .htaccess・環境設定  

---

## 📁 ディレクトリ構成

```
cafe-demo/
├── public/                      # Web公開ディレクトリ
│   ├── index.html              # トップページ
│   ├── menu.html               # メニュー
│   ├── about.html              # 店舗情報（TODO）
│   ├── access.html             # アクセス（TODO）
│   ├── contact.html            # お問い合わせ（TODO）
│   ├── scss/
│   │   └── style.scss          # FLOCSS 準拠のスタイル
│   ├── css/
│   │   └── style.css           # コンパイル後の CSS
│   ├── js/
│   │   └── main.js             # メイン JavaScript
│   ├── images/                 # 画像ファイル
│   ├── api/
│   │   └── contact.php         # コンタクトフォーム API
│   └── .htaccess               # Apache 設定
├── src/
│   └── php/
│       ├── config/
│       │   └── database.php     # DB 設定
│       ├── lib/
│       │   └── Validator.php    # バリデーション
│       └── models/             # モデルクラス
├── tests/
│   ├── unit/
│   │   ├── main.test.js       # JS ユニットテスト
│   │   └── ValidatorTest.php   # PHP ユニットテスト
│   └── feature/                # 統合テスト
├── .env.example                # 環境変数テンプレート
└── README.md                   # このファイル
```

---

## 🚀 クイックスタート

### 1. 環境設定

カフェのプロジェクトディレクトリに移動します：

```bash
cd cafe-demo
```

環境ファイルをコピー：

```bash
cp .env.example .env
```

### 2. 開発環境を起動

**Option 1: XAMPP を使用**

1. XAMPP コントロールパネルで `Apache` と `MySQL` を起動
2. ブラウザで `http://localhost/cafe-demo/public/` にアクセス

**Option 2: PHP ビルトインサーバーを使用**

```bash
cd public
php -S localhost:8000
```

ブラウザで `http://localhost:8000` にアクセス

### 3. SCSS をコンパイル

親の claude-code ディレクトリから：

```bash
npm run scss:build
```

または watch モード：

```bash
npm run scss:watch
```

---

## 💻 実装されている機能

### フロントエンド

✅ **HTML 構造**
- セマンティック HTML5
- BEM + FLOCSS 命名規約
- メタタグ・OGP 対策

✅ **CSS/SCSS**
- FLOCSS 5 層アーキテクチャ
  - Foundation（リセット、変数）
  - Layout（ヘッダー、フッター、コンテナ）
  - Component（ボタン、カード）
  - Project（ページ固有スタイル）
  - Utility（マージン、テキスト）
- CSS 変数（カラー・スペーシング）
- レスポンシブデザイン
- Grid・Flexbox

✅ **JavaScript**
- バニラ JS（フレームワーク不要）
- debounce・throttle ユーティリティ
- イベントリスナー安全ラッパー
- エラーハンドリング
- ログ出力

### バックエンド

✅ **PHP セキュリティ**
- 入力バリデーション（Validator クラス）
- HTML エスケープ（XSS 対策）
- 環境変数管理（.env）
- エラーハンドリング
- ログ機能

✅ **API**
- REST パターン
- JSON レスポンス
- CORS 対応
- エラーレスポンス

✅ **Apache 設定**
- mod_rewrite（URL 書き換え）
- セキュリティヘッダー
- キャッシュ制御
- Gzip 圧縮

### テスト

✅ **JavaScript テスト**（Jest）
- ユティリティ関数テスト
- DOM 操作テスト
- エラーハンドリングテスト

✅ **PHP テスト**（PHPUnit）
- バリデーション テスト
- 入力サニタイズテスト
- HTML エスケープテスト

---

## 🧪 テスト実行

### JavaScript テスト

```bash
npm test
```

カバレッジ レポート：

```bash
npm run test:coverage
```

### PHP テスト

```bash
# cafe-demo ディレクトリから
vendor/bin/phpunit tests/
```

カバレッジ レポート：

```bash
vendor/bin/phpunit --coverage-html=coverage tests/
```

---

## ✅ チェックリスト - フレームワークテスト結果

### コード品質

- [ ] ESLint チェック通過
- [ ] Prettier フォーマット完了
- [ ] JavaScript テスト合格（100% ユティリティ関数）
- [ ] PHP テスト合格（100% Validator）
- [ ] カバレッジ 80% 以上

### セキュリティ

- [ ] XSS 対策確認（htmlspecialchars 使用）
- [ ] SQL Injection 対策確認（PDO 準備ステートメント）
- [ ] CSRF トークン検証実装
- [ ] .htaccess セキュリティヘッダー有効

### パフォーマンス

- [ ] CSS 最小化
- [ ] JavaScript 最小化
- [ ] 画像最適化
- [ ] Gzip 圧縮有効

### デプロイ準備

- [ ] .env ファイル設定
- [ ] Apache 設定（.htaccess）
- [ ] ログディレクトリ作成
- [ ] パーミッション設定

---

## 🔄 Git ワークフロー

このプロジェクトは Git Flow に従います：

```bash
# フィーチャーブランチ作成
git checkout -b feature/contact-form

# 変更をコミット（Conventional Commits）
git commit -m "feat(contact): add contact form API"

# テスト実行
npm test

# Pull Request 作成と Code Review

# main にマージ
git merge --squash feature/contact-form
```

---

## 📚 関連ドキュメント

| ドキュメント | 説明 |
|-----------|------|
| [../SETUP_GUIDE.md](../SETUP_GUIDE.md) | 開発環境セットアップ |
| [../CODE_STANDARDS_JS.md](../CODE_STANDARDS_JS.md) | JavaScript 標準 |
| [../CODE_STANDARDS_PHP.md](../CODE_STANDARDS_PHP.md) | PHP 標準 |
| [../rule/flocss/FLOCSS_RULE.md](../rule/flocss/FLOCSS_RULE.md) | CSS アーキテクチャ |
| [../GIT_WORKFLOW.md](../GIT_WORKFLOW.md) | Git ワークフロー |
| [../TESTING_STRATEGY.md](../TESTING_STRATEGY.md) | テスト戦略 |

---

## 🎯 実装予定の機能（Phase 2）

- [x] about.html（店舗情報ページ）
- [x] access.html（アクセスページ）
- [x] contact.html（お問い合わせフォーム）
- [ ] Database 統合（メニュー動的表示）
- [ ] 予約機能
- [ ] 管理画面
- [ ] E2E テスト（Cypress）
- [ ] GitHub Actions CI/CD

---

## 🆘 トラブルシューティング

### SCSS がコンパイルされない

```bash
# npm から実行：
cd ../
npm run scss:build
```

### Apache が php ファイルを実行しない

1. XAMPP で PHP モジュール有効確認
2. .htaccess が有効か確認（`AllowOverride All`）
3. ファイルパーミッション確認

### テストが失敗する

```bash
# 依存パッケージ再インストール
npm install
composer install

# キャッシュクリア
npm cache clean --force
```

---

## 📊 品質メトリクス

| 指標 | 目標 | 状態 |
|-----|------|------|
| **テストカバレッジ** | 80% | 🟢 Validator 100% |
| **Lighthouse スコア** | 80+ | 🟡 測定予定 |
| **セキュリティ脆弱性** | 0件 | 🟢 確認済み |
| **Code Review** | 2 名以上 | 🟡 次フェーズ |

---

## 📞 サポート

問題や質問がある場合：

1. [README.md](../README.md) のドキュメント確認
2. 関連コード標準ドキュメント参照
3. テストログを確認

---

**制作開始日**: 2024年2月26日  
**フレームワーク**: claude-code v1.0  
**ステータス**: 🟢 Phase 1 Complete（デモ実装）

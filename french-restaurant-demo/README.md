# Le Jardin Français — Demo Site

フランス料理レストラン「Le Jardin Français（ル・ジャルダン・フランセ）」のデモWebサイトです。

## 概要

- **レストラン名**: Le Jardin Français
- **ロケーション**: 東京・麻布十番
- **技術スタック**: HTML5 / SCSS(FLOCSS) / Vanilla JS / PHP

## ページ構成

| ページ | URL | 内容 |
|---|---|---|
| トップ | `index.html` | ヒーロー・おすすめ料理・ストーリー |
| メニュー | `menu.html` | 前菜・メインディッシュ・デザート・ワイン・コース |
| シェフ・店舗情報 | `about.html` | シェフのストーリー・ヒストリー・フィロソフィー |
| アクセス | `access.html` | 地図・営業時間・アクセス情報 |
| 予約・お問い合わせ | `contact.html` | 予約フォーム・お問い合わせ |

## ディレクトリ構成

```
french-restaurant-demo/
├── public/                 # Web公開ディレクトリ
│   ├── index.html
│   ├── menu.html
│   ├── about.html
│   ├── access.html
│   ├── contact.html
│   ├── .htaccess
│   ├── api/
│   │   └── contact.php    # 予約・お問い合わせAPI
│   ├── css/
│   │   └── style.css      # コンパイル済みCSS
│   ├── scss/
│   │   └── style.scss     # SCSSソース（FLOCSS）
│   ├── js/
│   │   └── main.js        # メインJavaScript
│   └── images/
│       ├── hero-bg.svg
│       ├── placeholder-dish.svg
│       ├── placeholder-chef.svg
│       └── placeholder-interior.svg
├── src/php/
│   ├── config/database.php
│   └── lib/Validator.php
├── tests/
│   └── unit/main.test.js
├── .env.example
└── README.md
```

## セットアップ

### 1. SCSSのコンパイル

```bash
# プロジェクトルートから実行
cd ../  # claude-codeディレクトリへ
npx sass french-restaurant-demo/public/scss/style.scss french-restaurant-demo/public/css/style.css
```

### 2. XAMPPでの確認

`http://localhost/claude-code/french-restaurant-demo/public/` でアクセス。

### 3. テスト実行

```bash
cd ../ && npx jest french-restaurant-demo/tests
```

## 設計

### CSS（FLOCSS）

| レイヤー | プレフィックス | 用途 |
|---|---|---|
| Foundation | なし | リセット・CSS変数・タイポグラフィ |
| Layout | `.l-` | ページ構造（header, footer, section等） |
| Component | `.c-` | 再利用UI部品（button, card, menu-item等） |
| Project | `.p-` | ページ固有（featured, chef, timeline等） |
| Utility | `.u-` | 単一目的クラス（text-center, mt-lg等） |

### カラーパレット

| 変数 | 値 | 用途 |
|---|---|---|
| `--color-navy` | `#1e2a3a` | メイン・ヘッダー |
| `--color-gold` | `#c4a35a` | アクセント・ボーダー |
| `--color-burgundy` | `#7a1428` | 価格・強調 |
| `--color-cream` | `#f7f3ec` | 背景 |

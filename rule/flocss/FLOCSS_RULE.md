# FLOCSS コーディングルール

## 概要

このルールは「柴犬でもわかる FLOCSS」をもとに、開発現場でそのままコーディングルール（ガイドライン）として利用できるよう整理しました。

FLOCSS は CSS アーキテクチャで、レイヤーという考え方に基づいて スタイルを整理・管理していきます。

---

## 1. レイヤー構成と役割

スタイルは以下のレイヤーに分類して定義します。下に行くほど具体的で詳細度が高くなります。

### Foundation
- ブラウザのデフォルトスタイルの初期化（リセット CSS）
- 基本背景、タイポグラフィ
- SCSS 変数、Mixin などを定義
- プロジェクト全体で使用する基本的なスタイルの礎

### Layout
- ページ全体の大きな構造を定義（ヘッダー、メインエリア、サイドバー、フッターなど）
- **装飾的なスタイルは持たせない**
- レイアウト（幅や配置）のみに専念

### Object
以下の 3 つのサブレイヤーで構成：

#### Component
- 汎用的で再利用可能な小さなモジュール
- 具体例：ボタン、入力フォーム、カード、タグ
- 最低限の機能と装飾を持つ
- 何度も使われることを想定して設計

#### Project
- プロジェクト固有のコンテンツモジュール
- 具体例：記事一覧、プロフィール、商品詳細ページ
- **基本的にほとんどのUI はこのレイヤーに属します**
- 文脈に応じて特定の機能や見た目を持つ

#### Utility
- Component や Project で解決できない微細な調整
- 具体例：margin、padding、display、visibility など
- ヘルパークラスとして機能
- 最も詳細度が高い

---

## 2. ファイル構成とインポート順（カスケーディング）

CSS（SCSS）の記述およびファイルのインポート順は、**レイヤーの順序を厳守し、前後させてはいけません**。

### インポート順序（必須）
```
1. Foundation
2. Layout
3. Component
4. Project
5. Utility
```

### ファイル管理ルール

**基本方針：モジュール（Block）ごとにファイルを分割し、ディレクトリで管理**

#### 読み込み方法
- モジュール単位でディレクトリ内のファイルを一括インポートする場合は、glob（`@import "object/project/*";`など）を使った読み込みを推奨
- **例外**：`Foundation` 内のファイル（変数や mixin など）は読み込み順の依存関係が強いため、glob ではなく個別にインポート

#### ファイル構成例
```
scss/
├── foundation/
│   ├── _variables.scss
│   ├── _reset.scss
│   ├── _typography.scss
│   └── _mixins.scss
├── layout/
│   ├── _header.scss
│   ├── _main.scss
│   ├── _sidebar.scss
│   └── _footer.scss
├── object/
│   ├── component/
│   │   ├── _button.scss
│   │   ├── _form.scss
│   │   └── _card.scss
│   ├── project/
│   │   ├── _article-list.scss
│   │   ├── _user-profile.scss
│   │   └── _product-detail.scss
│   └── utility/
│       ├── _spacing.scss
│       ├── _display.scss
│       └── _position.scss
└── style.scss
```

#### style.scss での読み込み例
```scss
// Foundation（個別にインポート）
@import "foundation/variables";
@import "foundation/reset";
@import "foundation/typography";
@import "foundation/mixins";

// Layout
@import "layout/*";

// Object
@import "object/component/*";
@import "object/project/*";
@import "object/utility/*";
```

---

## 3. 命名規則

### 基本：BEM 記法
基本的な命名構造は BEM 記法に従います。

```
.Block__Element--Modifier

例：
.p-userCard__title--large
.c-button--primary
```

### プレフィックス（接頭辞）
所属レイヤーが判別できるよう、クラス名の先頭に接頭辞をつけます。

| レイヤー | プレフィックス | 例 |
|---------|-------------|-----|
| Layout | `.l-` | `.l-header`, `.l-main` |
| Component | `.c-` | `.c-button`, `.c-form` |
| Project | `.p-` | `.p-userCard`, `.p-entryList` |
| Utility | `.u-` | `.u-mb10`, `.u-textCenter` |

**注意**：一貫性があれば、Component は大文字始まり（`.Button`）、Project は小文字始まり（`.userList`）など、アレンジも許可します。その場合はプロジェクト開始時に統一を決めてください。

### Modifier の省略記法
クラス名が長くなるのを防ぐため、Modifier のBlock/Element名を省略し、ハイフン 1 つから始める記法を許可します。

```
例：
.p-ad.-large   （フルで書くなら .p-ad--large）
.c-button.-disabled   （フルで書くなら .c-button--disabled）
```

**⚠️ 重要：** `.-large` に直接スタイルを書くとグローバルに影響してしまうため、必ずベースとなるクラスと組み合わせてスタイルを定義してください。

```scss
// ✅ 正：ベースクラスと組み合わせ
.p-ad {
  width: 100%;
  &.-large {
    width: 200%;
  }
}

// ❌ 誤：単独での記述
.-large {
  width: 200%;
}
```

---

## 4. モジュールの設計・実装ルール

### 4.1 Component か Project かの判断基準

**基本方針：まずは Project で作成し、繰り返されたら Component に切り出す**

1. 対象のモジュールを最初は **Project** レイヤーで作成
2. コード作成・運用を進める中で、同じパターンが**複数回繰り返される**場面が出現
3. その時点で **Component** として切り出しを検討
4. 汎用性が高いことが確認できたら Component に昇格

```
例：
✅ ユーザーカード（文脈によって内容が異なる）→ Project
✅ ボタン（種類は多いが基本構造は共通）→ Component
✅ フォーム入力（汎用的で何度も使われる）→ Component
```

### 4.2 クラスの組み合わせと上書き

#### 意図的なカスケーディング
Component にデフォルトの装飾（枠線など）を持たせた上で、文脈に応じて Project のクラスを併記し、スタイルを上書きすることは許容されます。

```html
<!-- Component のデフォルト + Project での上書き -->
<div class="c-card p-articleCard">...</div>
```

```scss
// Component のデフォルト
.c-card {
  border: 1px solid #ccc;
  padding: 16px;
}

// Project で上書き
.p-articleCard {
  border: none;
  border-left: 4px solid #0066cc;
}
```

**条件**：必ず CSS の読み込み順が守られていること（Project は Component より後に読み込まれる）

#### Layout と Project の組み合わせ
ヘッダーなどの大きな要素において、役割を分離させます。

- **Layout クラス**：レイアウト（幅や配置）を担当
- **Project クラス**：見た目の装飾を担当

```html
<!-- HTML での併記 -->
<header class="l-header p-header">...</header>
```

```scss
// Layout：配置のみ
.l-header {
  display: flex;
  width: 100%;
  position: sticky;
  top: 0;
}

// Project：装飾
.p-header {
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 100;
}
```

### 4.3 禁止事項（アンチパターン）

#### ❌ 同レイヤー間でのセレクタのネスト
同じレイヤーのモジュール同士で依存関係を作ってはいけません。

```scss
// ❌ 禁止
.c-button .c-icon {
  color: blue;
}

// ❌ 禁止
.p-entryList .p-features__list {
  margin: 10px;
}
```

**理由**：子要素のセレクタ詳細度が予測しづらくなり、保守性が低下

**代替方法**：
```scss
// ✅ 推奨：独立したクラスを使用
.c-icon.-blue {
  color: blue;
}

// ✅ 推奨：Element として分離
.p-entryList__item {
  margin: 10px;
}
```

#### ❌ 同レイヤーモジュールの複数付与
1 つの HTML 要素に同じレイヤーの複数モジュールを混ぜてはいけません。

```html
<!-- ❌ 禁止 -->
<ul class="p-entryList p-features__list">...</ul>
```

**理由**：ファイルの読み込み順によって適用されるスタイルが変わってしまう問題が発生します。どちらが優先されるか不確定になり、不具合の原因に。

**代替方法**：
```html
<!-- ✅ 推奨：1 つだけ付与するか、異なるレイヤーを組み合わせ -->
<ul class="p-entryList">...</ul>

<!-- または Layout + Project の組み合わせは OK -->
<header class="l-header p-header">...</header>
```

---

## 5. 実装上の注意点

### 詳細度の管理
- **Foundation は全体に影響**するため、できるだけ詳細度を上げない
- **Utility は詳細度が高い**ので、他のクラスとの競合に注意
- **Component と Project は適度なバランス**を保つ

### リセット CSS の扱い
Foundation で用いるリセット CSS は、プロジェクトの要件に合わせて選択してください。

```
例：
- Normalize.css
- Ress
- プロジェクト独自のリセット
```

### SCSS 変数と mixin の活用
Foundation で定義した変数や mixin を全レイヤーで活用し、一貫性を保ちます。

```scss
// foundation/_variables.scss
$color-primary: #0066cc;
$spacing-unit: 8px;
$font-size-base: 16px;

// Component や Project で利用
.c-button {
  color: $color-primary;
  padding: $spacing-unit * 2;
}
```

---

## チェックリスト

実装時に以下を確認してください：

- [ ] クラス名の接頭辞が正しいか（`.l-`, `.c-`, `.p-`, `.u-`）
- [ ] 同レイヤーのモジュール間に依存関係がないか
- [ ] ファイルのインポート順序が正しいか（Foundation → Layout → Component → Project → Utility）
- [ ] Modifier の省略記法（`.-`）を使う場合、ベースクラスと組み合わせているか
- [ ] Foundation 内で全体に影響するグローバルなスタイルが入っていないか

---

## 参考資料

- [FLOCSS 公式](https://github.com/hiloki/flocss)
- 「柴犬でもわかる FLOCSS」技術書

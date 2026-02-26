# Git ワークフロー・ブランチ戦略

## ブランチ戦略：Git Flow（修正版）

```
┌─────────────────────────────────────────────────────┐
│ main ブランチ（本番環境）                             │
│ タグ: v1.0.0, v1.0.1 etc                            │
└──────────────────┬──────────────────────────────────┘
                   │
         ┌─────────▼──────────┐
         │ release ブランチ    │
         │ (本番前 QA/テスト)  │
         └─────────┬──────────┘
                   │
┌───────────────────▼──────────────────────────────────┐
│ develop ブランチ（開発環境）                           │
│ 統合・統合テスト                                      │
└──────────────┬─────────────────────┬────────────────┘
               │                     │
    ┌──────────▼────┐      ┌─────────▼──────┐
    │ feature/**    │      │ bugfix/**      │
    │ 新機能開発     │      │ バグ修正       │
    └───────────────┘      └────────────────┘
```

---

## ブランチ命名規則

| ブランチ種 | 命名規則 | 例 |
|----------|--------|-----|
| **main** | `main` | `main` |
| **develop** | `develop` | `develop` |
| **feature** | `feature/{issue-no}-{description}` | `feature/PROJ-001-header-component` |
| **bugfix** | `bugfix/{issue-no}-{description}` | `bugfix/PROJ-012-form-validation` |
| **release** | `release/{version}` | `release/1.0.0` |
| **hotfix** | `hotfix/{issue-no}-{description}` | `hotfix/PROJ-025-security-patch` |

**ルール**:
- 英数字＋ハイフン（アンダースコア・スペース・日本語は避ける）
- 小文字統一
- Issue番号を必ず含める

---

## コミットメッセージ規則（Conventional Commits）

### 形式
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type（必須）
| Type | 説明 |
|------|------|
| `feat` | 新機能追加 |
| `fix` | バグ修正 |
| `docs` | ドキュメント更新 |
| `style` | コード整形（機能変更なし） |
| `refactor` | リファクタリング |
| `perf` | パフォーマンス改善 |
| `test` | テスト追加・修正 |
| `chore` | ビルド・依存関係・設定変更 |
| `ci` | CI設定変更 |
| `sec` | セキュリティ対応 |

### Scope（オプション、推奨）
- 影響する範囲を指定
- 例：`css`, `js`, `php`, `api`, etc

### Subject（必須、50文字以内）
- 命令形で記述（過去形は avoid）
- 最初は大文字で開始
- ピリオド（.）で終わらない

### Body（オプション、複数行可）
- What/Why を詳しく説明
- 何故その変更が必要か背景を記述

### Footer（オプション）
- Issue Reference: `Closes #123`, `Fixes #456`
- Breaking Changes: `BREAKING CHANGE: description`

---

### コミットメッセージ例

**例1：新機能**
```
feat(header): add mobile navigation menu

- Implemented hamburger menu for screens < 768px
- Added smooth open/close animation
- Mobile menu items responsive to parent width

Closes #PROJ-001
```

**例2：バグ修正**
```
fix(form): correct email validation regex

- Previous regex failed for + addresses
- Now passes RFC 5322 standard
- Added unit tests for edge cases

Fixes #PROJ-012
```

**例3：セキュリティ対応**
```
sec(api): add CSRF token validation to forms

- Added middleware to validate CSRF tokens on POST/PUT/DELETE
- Token generated on page load
- Added to all form submissions

Closes #PROJ-025, BREAKING CHANGE: removed unsecured endpoints
```

---

## Pull Request（PR）プロセス

### PR 作成前
1. `develop` ブランチに最新の変更を pull
   ```bash
   git checkout develop
   git pull origin develop
   ```

2. feature ブランチを作成
   ```bash
   git checkout -b feature/PROJ-001-header
   ```

3. 実装・テスト実施

### PR 作成時

**PR タイトル**：コミットメッセージ Subject と統一
```
feat(header): add mobile navigation menu
```

**PR 説明**：以下を含める
```markdown
## 概要
- 何を実装したか（何が変わったか）
- なぜそれが必要か

## 対応 Issue
Closes #PROJ-001

## テスト内容
- [ ] 機能テスト実施
- [ ] ブラウザテスト（Chrome, Firefox, Safari）
- [ ] レスポンシブ確認

## チェックリスト
- [ ] コードレビュー対象ない
- [ ] テスト追加/修正した
- [ ] ドキュメント更新した
- [ ] Security check 実施した

## スクリーンショット（UI変更時）
ビフォーアフター画像を貼付
```

### レビュー・マージプロセス
1. **最低2名のレビュー** → Approve が必須
2. **自動テスト PASS** → CI/CD が成功
3. **コンフリクト解決** → 他ブランチと競合なし
4. **Squash Merge** → develop にマージ（コミット履歴を整理）

---

## 開発フロー手順

### Phase 4: 開発・実装時の流れ

```bash
# 1. develop に最新 pull
git checkout develop
git pull origin develop

# 2. feature ブランチ作成
git checkout -b feature/PROJ-001-header-component

# 3. 実装・コミット
git add .
git commit -m "feat(header): add mobile navigation menu

- Implemented hamburger menu for screens < 768px
- Added smooth open/close animation

Closes #PROJ-001"

# 4.複数回コミット（機能単位）
# ...

# 5. push
git push origin feature/PROJ-001-header-component

# 6. GitHub/GitLab で PR 作成
# 7. レビュー → 修正 → Approve
# 8. Squash Merge to develop
```

### バグ修正時
```bash
# develop から bugfix ブランチ作成
git checkout develop
git pull origin develop
git checkout -b bugfix/PROJ-012-form-validation

# 修正・コミット
git add .
git commit -m "fix(form): correct email validation

- Previous regex failed for + addresses
- Now passes RFC 5322 standard

Fixes #PROJ-012"

# push → PR → レビュー → Merge
```

### 本番対応（hotfix）
```bash
# main から hotfix ブランチ作成
git checkout main
git pull origin main
git checkout -b hotfix/PROJ-025-security-patch

# 修正・コミット
git add .
git commit -m "sec(api): add CSRF validation

Closes #PROJ-025"

# main に PR → Approve → Merge
# develop にも同じ修正をマージ
git checkout develop
git merge hotfix/PROJ-025-security-patch
```

---

## .gitignore（推奨）

詳細は [.gitignore](.gitignore) を参照

---

## Git コマンド チートシート

| コマンド | 説明 |
|--------|------|
| `git status` | 現在のブランチ・変更状態確認 |
| `git log --oneline` | コミット履歴確認（1行） |
| `git diff` | 変更内容をエディタで確認 |
| `git add .` | 全ファイルをステージ |
| `git commit -m "message"` | コミット |
| `git push origin {branch}` | リモートにプッシュ |
| `git pull origin {branch}` | リモートから最新 pull |
| `git checkout -b {branch}` | ブランチ作成・切り替え |
| `git merge {branch}` | 現在のブランチに指定ブランチをマージ |
| `git rebase {branch}` | リベース（コミット履歴確認後） |

---

## よくある mistake と対応

### ❌ 間違い 1: `main` に直接コミット
```bash
# ❌ 禁止
git checkout main
git add .
git commit -m "..."

# ✅ 正しい
git checkout develop  # または feature ブランチ
git add .
git commit -m "..."
```

### ❌ 間違い 2: コミットメッセージが不明確
```bash
# ❌ 禁止
git commit -m "fix bug"
git commit -m "update"

# ✅ 正しい
git commit -m "fix(form): correct email validation regex"
```

### ❌ 間違い 3: 大量のファイルを1コミットに
```bash
# ❌ 避ける
git add . && git commit -m "big update"

# ✅ 機能単位でコミット
git add src/css/
git commit -m "feat(css): add FLOCSS component styles"
git add src/js/
git commit -m "feat(js): add form validation"
```

---

## 参考資料

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [GitHub Flow](https://guides.github.com/introduction/flow/)

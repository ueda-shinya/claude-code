# テスト戦略・基準

## テスト階層（Test Pyramid）

```
         ⬜ E2E / UI テスト
        ⬜ ⬜ 統合テスト
       ⬜ ⬜ ⬜ ユニットテスト
```

| テスト種 | 対象 | ツール | Coverage 目標 | 実施タイミング |
|---------|------|--------|-------------|----------------|
| **Unit** | 単一関数・メソッド | Jest (JS) / PHPUnit (PHP) | 80%+ | Each commit |
| **Integration** | 複数モジュール連携 | Jest / PHPUnit | 60%+ | Before PR |
| **E2E / UI** | ユーザーシナリオ全体 | Selenium / Playwright / Cypress | 主要フロー | Phase 5 |
| **Performance** | ページ速度・応答時間 | Lighthouse / WebPageTest | 80+ / < 2s | Phase 5 |
| **Security** | 脆弱性スキャン | OWASP ZAP / Burp | ゼロ脆弱性 | Pre-release |

---

## ユニットテスト（Unit Test）

### JavaScript / Jest

**セットアップ**
```bash
npm install --save-dev jest @testing-library/dom
```

**package.json スクリプス**
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

**テスト例**
```javascript
// src/js/utils.test.js
import { calculateTotal, formatCurrency } from './utils';

describe('Utility Functions', () => {
  
  describe('calculateTotal', () => {
    test('should sum cart items', () => {
      const items = [
        { price: 10, quantity: 2 },
        { price: 20, quantity: 1 },
      ];
      expect(calculateTotal(items)).toBe(40);
    });

    test('should return 0 for empty cart', () => {
      expect(calculateTotal([])).toBe(0);
    });

    test('should handle negative prices', () => {
      const items = [{ price: -5, quantity: 1 }];
      expect(calculateTotal(items)).toBe(-5);
    });
  });

  describe('formatCurrency', () => {
    test('should format number as currency', () => {
      expect(formatCurrency(1234.5)).toBe('$1,234.50');
    });
  });

});
```

**実行**
```bash
npm test              # 全テスト実行
npm run test:watch   # ウォッチモード
npm run test:coverage  # カバレッジレポート（coverage/ フォルダ）
```

### PHP / PHPUnit

**セットアップ**
```bash
php composer.phar require --dev phpunit/phpunit
```

**テスト例**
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
    $this->assertFalse($this->validator->validateEmail('invalid'));
  }

  /**
   * @dataProvider passwordProvider
   */
  public function testPasswordStrength($password, $expected) {
    $this->assertEquals($expected, $this->validator->validatePassword($password));
  }

  public function passwordProvider() {
    return [
      ['Secure123', true],
      ['weak', false],
      ['NoNumbers', false],
    ];
  }
}
```

**実行**
```bash
./vendor/bin/phpunit                    # 全テスト
./vendor/bin/phpunit tests/             # ディレクトリ指定
./vendor/bin/phpunit --coverage-html=coverage  # カバレッジレポート
```

---

## 統合テスト（Integration Test）

### API テスト

```php
<?php

class ContactAPITest extends TestCase {
  private $apiUrl = 'http://localhost/api';

  public function testContactFormSubmission() {
    $data = [
      'name' => 'John Doe',
      'email' => 'john@example.com',
      'message' => 'Test message',
    ];

    $response = $this->post("{$this->apiUrl}/contact", $data);
    
    $this->assertResponseStatus(200, $response);
    $this->assertContains('Your message was sent', $response['message']);
  }

  public function testContactFormValidation() {
    $data = ['name' => '', 'email' => 'invalid'];  // 不正データ

    $response = $this->post("{$this->apiUrl}/contact", $data);
    
    $this->assertResponseStatus(400, $response);
    $this->assertContains('validation_error', $response['error']['code']);
  }
}
```

---

## E2E / UI テスト（End-to-End Test）

### Cypress（推奨）

**セットアップ**
```bash
npm install --save-dev cypress
npx cypress open  # GUI 起動
```

**テスト例**
```javascript
// cypress/e2e/contact-form.cy.js

describe('Contact Form', () => {

  beforeEach(() => {
    cy.visit('http://localhost/contact');
  });

  it('should submit contact form successfully', () => {
    cy.get('input[name="name"]').type('John Doe');
    cy.get('input[name="email"]').type('john@example.com');
    cy.get('textarea[name="message"]').type('Test message');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Thank you for your message').should('be.visible');
  });

  it('should show validation error for invalid email', () => {
    cy.get('input[name="email"]').type('invalid-email');
    cy.get('button[type="submit"]').click();
    
    cy.contains('Invalid email format').should('be.visible');
  });

  it('should show form errors when submitting empty form', () => {
    cy.get('button[type="submit"]').click();
    
    cy.contains('Name is required').should('be.visible');
    cy.contains('Email is required').should('be.visible');
  });

});
```

**実行**
```bash
npx cypress run                    # ヘッドレス実行（CI用）
npx cypress run --spec "cypress/e2e/contact-form.cy.js"  # 特定テストのみ
```

---

## パフォーマンステスト

### Lighthouse（自動化）

**スクリプト実行**
```bash
#!/bin/bash
# scripts/lighthouse-test.sh

URLS=(
  "https://example.com"
  "https://example.com/about"
  "https://example.com/contact"
)

for url in "${URLS[@]}"; do
  lighthouse "$url" --output-path reports/lighthouse-$(date +%Y%m%d-%H%M%S).html
done
```

**基準**
- Performance: 80+
- Accessibility: 90+
- Best Practices: 85+
- SEO: 90+

### WebPageTest

手動テストでも良し：https://www.webpagetest.org/

---

## セキュリティテスト

### OWASP ZAP（自動スキャン）

```bash
docker run -v $(pwd):/zap/wrk:rw --user $(id -u):$(id -g) \
  owasp/zap2docker-stable zap-baseline.py \
  -t https://example.com \
  -r report.html
```

### 手動テスト チェックリスト

- [ ] SQL インジェクション（' or '1'='1）
- [ ] XSS（<script>alert('xss')</script>）
- [ ] CSRF トークン検証
- [ ] パスワードリセット URL が有効期限・一時的か
- [ ] API に認証・認可があるか

---

## テスト実行タイムライン

### 開発中（Developers）
```bash
npm run test:watch  # コード変更時に自動実行
npm run test:coverage  # PR 送信前に確認
```

### PR 提出時（CI/CD）
```bash
# GitHub Actions / GitLab CI で自動実行
npm test
npm run lint
./vendor/bin/phpunit --coverage-text
```

### Phase 4 中頃（QA テスター）
- API 統合テスト実行
- 主要 UI フロー E2E テスト実行

### Phase 5（QA 本格テスト）
- 全機能ユニットテスト確認
- 統合テスト実行
- E2E テスト実行
- パフォーマンステスト（Lighthouse 80+）
- セキュリティスキャン

### Pre-Release（最終確認）
- ステージング環境で全テスト
- Rollback テスト
- 本番チェックリスト確認

---

## テストカバレッジ目標

| タイプ | 対象 | 目標 | 測定方法 |
|--------|------|------|--------|
| Lines | セットアップ以外の全行 | 80%+ | Coverage tool |
| Branches | if/switch など条件分岐 | 70%+ | Coverage tool |
| Functions | 全関数 | 85%+ | Coverage tool |
| Critical Path | ユーザー主要フロー（ユーザー登録・ログイン等） | 100% | E2E テスト |

**Coverage レポート確認**
```bash
# Jest
open coverage/lcov-report/index.html

# PHPUnit
open coverage/index.html
```

---

## テスト失敗時の対応

### PR は BLOCK
```
CI テストが 1 つでも失敗 → PR マージ禁止
↓
Author が修正 → テスト再実行 → パス後に Merge
```

### 本番での バグ発見
```
1. バグ確認・再現手順を記録
2. バグ ID（PROJ-XXX）作成
3. Bugfix ブランチで修正
4. ユニットテスト追加（再発防止）
5. PR → Review → Merge
6. ホットフィックス本番デプロイ
```

---

## テスト管理ツール

推奨ツール：
- **テスト管理**: TestRail / Testrail
- **バグ追跡**: Jira / GitHub Issues
- **CI/CD**: GitHub Actions / GitLab CI / Jenkins
- **カバレッジ**: Codecov / Code Climate

---

## チェックリスト

開発フェーズ終了時：
- [ ] ユニットテスト カバレッジ 80%+
- [ ] 統合テスト OK （API・DB 連携）
- [ ] E2E テスト OK （主要フロー）
- [ ] Lighthouse 80+
- [ ] セキュリティスキャン ゼロ脆弱性

Phase 5 終了時：
- [ ] 全自動テスト PASS
- [ ] 手動テスト OK（QA テスター署名）
- [ ] パフォーマンス目標達成
- [ ] バグゼロ（重大度：高以上）

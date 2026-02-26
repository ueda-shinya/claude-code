# JavaScript コーディング基準

## 概要

このドキュメントは、claude-code プロジェクトにおける JavaScript 実装の基準を定めます。
ES6+ / 最新のベストプラクティスに従い、可読性・保守性・パフォーマンスを重視します。

---

## 命名規則

### 変数・関数（camelCase）
```javascript
// ✅ 推奨
const userName = 'John';
const isUserActive = true;
const getUserData = () => {};

// ❌ 避ける
const user_name = 'John';
const UseData = {};
const get_user_data = () => {};
```

### クラス・コンストラクタ（PascalCase）
```javascript
// ✅ 推奨
class UserProfile {}
class FormValidator {}

// ❌ 避ける
class userProfile {}
class form_validator {}
```

### 定数（UPPER_SNAKE_CASE）
```javascript
// ✅ 推奨
const MAX_USERS = 100;
const API_ENDPOINT = 'https://api.example.com';

// ❌ 避ける
const maxUsers = 100;
const max_users = 100;
```

### プライベート変数（先頭に _）
```javascript
class UserService {
  _privateData = null;  // プライベート

  _getPrivateInfo() {}  // プライベートメソッド
}
```

---

## 変数宣言

### const / let の優先順位
```javascript
// ✅ 優先度 1: const（再割り当てなし）
const email = 'user@example.com';
const config = { timeout: 5000 };

// ✅ 優先度 2: let（再割り当てあり）
let retryCount = 0;
if (condition) {
  retryCount = 3;
}

// ❌ 避ける: var
var totalPrice = 0;  // スコープが混乱する
```

### オブジェクト・配列の宣言
```javascript
// ✅ 推奨
const user = {
  name: 'John',
  email: 'john@example.com',
};

const items = ['apple', 'banana', 'orange'];

// ❌ 避ける
const user = {};
user.name = 'John';
user.email = 'john@example.com';
```

---

## 関数・メソッド

### 関数の定義
```javascript
// ✅ アロー関数（推奨）
const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price, 0);
};

// ✅ 通常の関数宣言
function fetchUserData(userId) {
  return fetch(`/api/users/${userId}`);
}

// ❌ anonymous 関数は避ける
const processData = function(data) {};
```

### 関数の引数
```javascript
// ✅ 推奨: 少ない引数（3個以下）
const createUser = (name, email, role = 'user') => {
  return { name, email, role };
};

// ✅ 多い場合はオブジェクト分割
const createUser = ({ name, email, role = 'user' }) => {
  return { name, email, role };
};

// ❌ 多すぎる引数は避ける
const createUser = (name, email, role, status, verified, lastLogin, tags) => {};
```

### 戻り値
```javascript
// ✅ 推奨: 明示的に return
const getUserAge = (birthYear) => {
  const currentYear = new Date().getFullYear();
  return currentYear - birthYear;
};

// ❌ 避ける: 複雑な式
const getUserAge = (birthYear) => new Date().getFullYear() - birthYear;
```

### JSDoc コメント
```javascript
/**
 * ユーザーデータを取得
 * @param {number} userId - ユーザーID
 * @returns {Promise<Object>} ユーザーオブジェクト
 * @throws {Error} ユーザーが見つからない場合
 * @example
 * const user = await getUser(123);
 */
const getUser = async (userId) => {
  if (!userId) throw new Error('userId is required');
  return fetch(`/api/users/${userId}`).then(r => r.json());
};
```

---

## 非同期処理

### async/await（推奨）
```javascript
// ✅ 推奨
const fetchUserAndPosts = async (userId) => {
  try {
    const user = await fetch(`/api/users/${userId}`).then(r => r.json());
    const posts = await fetch(`/api/users/${userId}/posts`).then(r => r.json());
    return { user, posts };
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    throw error;
  }
};

// ✅ Promise.all で並列実行
const fetchConcurrent = async (userId) => {
  try {
    const [user, posts] = await Promise.all([
      fetch(`/api/users/${userId}`).then(r => r.json()),
      fetch(`/api/users/${userId}/posts`).then(r => r.json()),
    ]);
    return { user, posts };
  } catch (error) {
    console.error('Error fetching:', error);
  }
};
```

### エラーハンドリング
```javascript
// ✅ 推奨
const fetchData = async (url) => {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', error.message);
    // ユーザーに通知 or ログ記録
    throw error;
  }
};

// ❌ エラー無視は避ける
const fetchData = async (url) => {
  const response = await fetch(url);
  return response.json();  // エラーキャッチなし
};
```

---

## 配列操作

### 推奨メソッド
```javascript
const users = [
  { id: 1, name: 'Alice', active: true },
  { id: 2, name: 'Bob', active: false },
];

// ✅ filter
const activeUsers = users.filter(u => u.active);

// ✅ map
const userNames = users.map(u => u.name);

// ✅ find
const firstUser = users.find(u => u.id === 1);

// ✅ reduce
const userIds = users.reduce((ids, u) => [...ids, u.id], []);

// ❌ 避ける: forEach で副作用
users.forEach(u => {
  totalUsers++; // 副作用がある
});
```

---

## オブジェクト操作

### スプレッド演算子
```javascript
// ✅ 推奨: オブジェクト合成
const user = { name: 'Alice', email: 'alice@example.com' };
const updatedUser = { ...user, role: 'admin' };  // { name: 'Alice', email, role: 'admin' }

// ✅ 推奨: 配列合成
const arr1 = [1, 2, 3];
const arr2 = [...arr1, 4, 5];  // [1, 2, 3, 4, 5]

// ❌ 避ける: オブジェクト直接変更
user.role = 'admin';  // 予期しない副作用
```

### オブジェクト分割
```javascript
// ✅ 推奨
const printUser = ({ name, email, role = 'user' }) => {
  console.log(`User: ${name}, Email: ${email}, Role: ${role}`);
};

// ✅ ネストされた分割
const { user: { name, email } } = response;

// ❌ 避ける: 逐一アクセス
const name = response.user.name;
const email = response.user.email;
```

---

## 条件分岐

### 三項演算子
```javascript
// ✅ シンプルな条件
const status = isActive ? 'active' : 'inactive';

// ❌ 複雑な三項演算子（ネストは避ける）
const priority = isUrgent ? 'high' : isImportant ? 'medium' : 'low';

// ✅ 複雑な場合は if-else or switch
let priority;
if (isUrgent) {
  priority = 'high';
} else if (isImportant) {
  priority = 'medium';
} else {
  priority = 'low';
}
```

### 論理演算子
```javascript
// ✅ 推奨
const userName = user?.name ?? 'Anonymous';  // null coalescing
const isValid = email && email.includes('@');  // && で条件確認

// ❌ 避ける: 複雑な論理
if (user && user.id && user.id > 0 && user.active) {}
// ✅ 上記は以下に
if (user?.id > 0 && user.active) {}
```

---

## DOM 操作

### イベントリスナー
```javascript
// ✅ 推奨
const handleClick = (event) => {
  console.log('Button clicked', event.target);
};
button.addEventListener('click', handleClick);

// ✅ イベント委譲
document.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete-btn')) {
    deleteItem(event.target.dataset.id);
  }
});

// ❌ 避ける: インライン onclick
button.onclick = () => { console.log('clicked'); };
```

### DOM クエリ
```javascript
// ✅ 推奨: 再利用可能
const submitButton = document.getElementById('submit-btn');

// ✅ キャッシュ
const activeItems = document.querySelectorAll('.item.active');
activeItems.forEach(item => {
  item.addEventListener('click', handleClick);
});

// ❌ 避ける: 毎回クエリ
for (let i = 0; i < 1000; i++) {
  document.getElementById('item').click();  // 毎回 DOM アクセス
}
```

---

## クラス・モジュール

### クラス定義
```javascript
/**
 * ユーザー管理クラス
 */
class UserManager {
  constructor(apiUrl) {
    this.apiUrl = apiUrl;
    this._cache = null;  // プライベート
  }

  /**
   * ユーザーを取得
   * @param {number} userId
   * @returns {Promise<Object>}
   */
  async fetchUser(userId) {
    return fetch(`${this.apiUrl}/users/${userId}`)
      .then(r => r.json());
  }

  // プライベートメソッド
  _validateUserId(userId) {
    return typeof userId === 'number' && userId > 0;
  }
}

// 使用
const userManager = new UserManager('https://api.example.com');
const user = await userManager.fetchUser(123);
```

### ES6 モジュール
```javascript
// ✅ named export
export const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price, 0);
};

// ✅ default export
export default class ValidationService {
  validate(value) {
    return !!value;
  }
}

// ✅ import
import ValidationService, { calculateTotal } from './utils.js';
```

---

## パフォーマンス

### メモリリーク防止
```javascript
// ✅ 推奨: リスナーを削除
const handleClick = () => console.log('clicked');
button.addEventListener('click', handleClick);
// 不要になったら
button.removeEventListener('click', handleClick);

// ❌ リスナーが残る
button.addEventListener('click', () => console.log('clicked'));
// 削除方法がない（メモリリーク）
```

### デバウンス・スロットル
```javascript
// ✅ デバウンス（入力完了後に実行）
const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

const handleSearch = debounce((query) => {
  searchUsers(query);
}, 300);

// ✅ スロットル（定期的に実行）
const throttle = (fn, delay) => {
  let lastCall = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      fn(...args);
      lastCall = now;
    }
  };
};

window.addEventListener('scroll', throttle(() => {
  console.log('Scrolling');
}, 100));
```

---

## テスト

各関数は Jest でユニットテストを記述：

```javascript
// ✅ calculateTotal.test.js
import { calculateTotal } from './utils';

describe('calculateTotal', () => {
  test('should calculate sum of prices', () => {
    const items = [
      { price: 10 },
      { price: 20 },
    ];
    expect(calculateTotal(items)).toBe(30);
  });

  test('should return 0 for empty array', () => {
    expect(calculateTotal([])).toBe(0);
  });
});
```

---

## コードレビューチェックリスト

- [ ] 変数名は camelCase か
- [ ] const/let で var を使ってないか
- [ ] 関数は3個以下の引数か（多い場合はオブジェクト化）
- [ ] エラーハンドリングがあるか（async/await）
- [ ] JSDoc コメントがあるか（公開関数）
- [ ] コンソール.log が残ってないか
- [ ] メモリリークの可能性はないか（イベントリスナー削除）

---

## 参考資料

- [MDN Web Docs - JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/)
- [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- [Google JavaScript Style Guide](https://google.github.io/styleguide/jsguide.html)

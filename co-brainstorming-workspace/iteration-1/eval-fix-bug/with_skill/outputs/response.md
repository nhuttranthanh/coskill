# Fix Bug: TypeError: cannot read property of undefined at line 42

Lỗi `TypeError: cannot read property of undefined` xảy ra khi bạn cố gắng truy cập một thuộc tính trên một giá trị là `undefined`.

Ví dụ:

```js
// Line 42 — lỗi nếu `user` là undefined
const name = user.name;
```

## Cách fix phổ biến

**1. Kiểm tra trước khi truy cập:**

```js
if (user !== undefined && user !== null) {
  const name = user.name;
}
```

**2. Dùng optional chaining (`?.`) — cách gọn nhất:**

```js
const name = user?.name;
```

**3. Dùng giá trị mặc định:**

```js
const name = user?.name ?? 'Anonymous';
```

## Cần thêm context để fix chính xác

Để fix đúng, bạn cần cung cấp:
- **Đoạn code ở line 42** (và vài dòng xung quanh)
- **Biến nào** đang bị `undefined`
- **Dữ liệu** bạn đang truyền vào (props, API response, state, v.v.)

Paste code vào và mình sẽ fix cụ thể cho bạn.

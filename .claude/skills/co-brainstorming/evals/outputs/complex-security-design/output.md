# Eval Output: complex-security-design

**Prompt:** Before I implement it, design the password storage and session handling for our login backend, including how tokens are issued and revoked.

**Skill invoked:** co-brainstorming

---

Level: complex (security-critical design — password storage, session tokens, revocation là những quyết định khó đảo ngược, ảnh hưởng trực tiếp đến bảo mật dữ liệu user)

*Đã call advisor (Opus) trước final recommendation theo model policy.*

---

# Thiết kế Password Storage và Session Handling cho Login Backend

## Problem & Goal Summary

User muốn thiết kế đúng ngay từ đầu — trước khi implement — hệ thống xác thực gồm: lưu trữ mật khẩu an toàn, quản lý session, cơ chế cấp phát và thu hồi token. Đây là security-critical design: sai ở giai đoạn này có thể dẫn đến lộ mật khẩu user, session hijacking, hoặc không thể revoke quyền truy cập khi bị xâm phạm.

## Context & Requirements

- Chưa có implementation nào — đây là greenfield design
- Cần cover: password hashing, session storage, token issuance, token revocation
- Stack chưa rõ → các scenarios sẽ stack-agnostic, focus vào pattern

## Analysis

### Password Hashing
- **Argon2id** là lựa chọn đúng hiện tại (thắng Password Hashing Competition). Minimum params: 64MB memory, 3 iterations, parallelism 1.
- **bcrypt** chấp nhận được nếu Argon2 không available, nhưng có bug ngầm: truncate password ở 72 bytes.
- **Không dùng SHA-256/SHA-512 kể cả có salt** — đây là fast hash, ngược với mục đích.
- **PBKDF2** chỉ dùng khi compliance bắt buộc.

### Session Strategy: Stateful vs Stateless
| | Stateful (opaque token + session DB) | Stateless (JWT) |
|---|---|---|
| Revocation | Tức thì — xóa row | Phức tạp — cần thêm state |
| Token size | 32 bytes random ID | 1KB+ mỗi request |
| Complexity | Đơn giản | Cần key rotation, claim validation |
| Phù hợp | Monolith, typical web app | Microservices cần validate không gọi central service |

**Advisor (Opus) khuyến nghị:** Stateful sessions cho typical web app — JWTs chỉ khi có architectural reason rõ ràng.

### Token Revocation với JWT (nếu phải dùng)
Không có cách revoke stateless JWT mà không đưa state vào đâu đó. Ba pattern:
1. **Short-lived access token (5-15 phút) + opaque refresh token server-side** — standard, revoke bằng cách xóa refresh token
2. **Server-side blocklist** — negates stateless benefit
3. **Token versioning** — counter per-user trong DB, increment khi "revoke all"

### Các lỗi critical thường gặp
- Lưu JWT trong `localStorage` — bị XSS đọc được; dùng HttpOnly/Secure/SameSite=Strict cookie
- Không rate limit login endpoint — brute force
- Timing attack: luôn hash password kể cả user không tồn tại (constant time response)
- Session fixation: regenerate session ID sau khi authenticate thành công
- Thiếu CSRF protection trên login form
- Request logging middleware vô tình log password từ POST body

## Scenarios & Solutions

### Scenario A: Stateful Session với Argon2id (Recommended)
Pattern đơn giản, secure nhất cho web app thông thường.

```python
# Password storage
import argon2
ph = argon2.PasswordHasher(memory_cost=65536, time_cost=3, parallelism=1)
hashed = ph.hash(password)  # store this

# Verification (constant-time built-in)
try:
    ph.verify(hashed, provided_password)
    if ph.check_needs_rehash(hashed):
        hashed = ph.hash(provided_password)  # update hash on login
except argon2.exceptions.VerifyMismatchError:
    pass  # always run verify even if user not found

# Session issuance
import secrets
session_token = secrets.token_hex(32)  # 64-char hex = 256 bits entropy
# Store: sessions table { token_hash, user_id, created_at, expires_at, ip, user_agent }
# Send as: Set-Cookie: session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/
```

Revoke: `DELETE FROM sessions WHERE token_hash = ?` (logout) hoặc `DELETE FROM sessions WHERE user_id = ?` (revoke all).

**Phù hợp khi:** web app monolith hoặc API với một service duy nhất authenticate.

### Scenario B: JWT với Short-lived Access + Opaque Refresh Token
Dùng khi cần stateless validation ở nhiều microservices.

```
┌─────────┐    login     ┌──────────────┐
│  Client │ ──────────► │  Auth Service│
│         │ ◄────────── │              │
│         │  access_jwt  │  - issues 15min JWT
│         │  refresh_tok │  - stores refresh token (opaque, 30 days)
└─────────┘              └──────────────┘
     │
     │ API call + access_jwt (Authorization: Bearer)
     ▼
┌──────────┐  validates JWT signature only (no DB call)
│  Service │  → stateless fast path
└──────────┘

Logout: DELETE refresh_token from DB → access token expires in ≤15 min
Revoke all: increment user.token_version in DB → all JWTs with old version rejected
```

**Phù hợp khi:** microservices architecture, nhiều services cần validate token độc lập.

### Scenario C: Token Versioning để "Revoke All Sessions"
Áp dụng thêm vào Scenario A hoặc B để hỗ trợ "đăng xuất tất cả thiết bị".

```sql
-- users table
ALTER TABLE users ADD COLUMN token_version INTEGER DEFAULT 0;

-- On "revoke all": UPDATE users SET token_version = token_version + 1
-- On session validation: check sessions.token_version = users.token_version
-- Mismatch → reject + delete stale session
```

**Phù hợp khi:** cần "sign out everywhere" (sau khi đổi mật khẩu, phát hiện xâm phạm).

### Scenario D: Chỉ dùng bcrypt (Legacy/Compatibility)
Nếu environment không hỗ trợ Argon2 (Node.js cũ, một số managed platforms):

```javascript
const bcrypt = require('bcrypt');
const ROUNDS = 12; // 10 minimum, 12 recommended
// WARNING: bcrypt truncates at 72 bytes
// Workaround: pre-hash với SHA-256 trước khi bcrypt
const prehash = crypto.createHash('sha256').update(password).digest('base64');
const hash = await bcrypt.hash(prehash, ROUNDS);
```

**Phù hợp khi:** không thể dùng Argon2, cần compatibility với existing system.

## Key Considerations

1. **Argon2id > bcrypt > PBKDF2**: Không dùng fast hash dù có salt. Nếu buộc dùng bcrypt, pre-hash để tránh 72-byte truncation.
2. **Stateful session cho web app thông thường**: Đơn giản hơn, revoke tức thì, không có "JWT gotchas". Chỉ dùng JWT khi cần distributed validation.
3. **Revocation luôn cần state**: Nếu chọn JWT, chấp nhận trade-off: hoặc access token tồn tại đến hết TTL sau logout, hoặc giữ blocklist/refresh token store trên server.
4. **Cookie > localStorage**: JWT hay session token đều phải đặt trong HttpOnly Secure cookie, không phải localStorage.
5. **Constant-time compare và always-hash**: Để tránh timing attack và user enumeration, luôn chạy hash verify kể cả khi user không tồn tại trong DB.

## Recommended Approach

**Argon2id + Stateful Session + HttpOnly Cookie** — đây là combination đơn giản nhất, secure nhất cho web app thông thường (Opus advisor đồng thuận).

Migration path:
1. Implement Argon2id password hashing với params: `memory=65536, time=3, parallelism=1`
2. Sessions table: `{ id, token_hash (SHA-256 of token), user_id, created_at, expires_at, last_seen_at, user_agent }`
3. Phát token bằng `secrets.token_hex(32)` (hoặc equivalent), lưu SHA-256 hash của token (không lưu raw)
4. Set cookie: `HttpOnly; Secure; SameSite=Strict; Max-Age=86400` (hoặc session cookie)
5. Rate limit login: max 5 lần/phút/IP, progressive delay sau 3 lần thất bại
6. Regenerate session ID sau mỗi lần authenticate thành công (session fixation)
7. Thêm token_version nếu cần "revoke all sessions" (Scenario C)

Nếu sau này cần scale sang microservices: giữ nguyên Argon2id, chuyển sang short-lived JWT + opaque refresh token (Scenario B). Auth service là điểm duy nhất biết password hash — services khác chỉ validate JWT signature.

> **Lưu ý**: Thiết kế này bao gồm technical pattern. Compliance requirements (GDPR, PCI-DSS, local regulations) cần xác minh với chuyên gia bảo mật/pháp lý tùy context triển khai.

---

*Brainstorm saved to: brainstorms/20261221233705_brainstorm.md*

---
name: co-conventions
description: "Coding conventions cho project. Load đúng stack rules (Next.js, Spring Boot, v.v.) từ CLAUDE.md § Architecture. Dùng khi viết code, review code, tạo file mới. Triggers: conventions, coding rules, review code, style guide."
metadata:
  version: 1.0.0
  category: coding
  tags: [conventions, nextjs, springboot, coding-rules]
---

# Conventions

Coding conventions cho project hiện tại. Load đúng stack rules dựa trên context.

## When to Use

Khi viết code, review code, hoặc tạo file mới. **Không cần** khi brainstorm hoặc planning — những lúc đó CLAUDE.md đủ.

## Quy trình

### Bước 1: Đọc context

Đọc CLAUDE.md § Architecture để biết project dùng stack gì. Xác định user đang làm gì: frontend, backend, hay cả hai.

### Bước 2: Resolve stack

Từ § Architecture, xác định stack FE và BE. Với mỗi stack, tìm folder matching trong `stacks/`:

```bash
ls stacks/
```

| Tình huống | Hành động |
|---|---|
| Architecture nêu 1 stack FE + 1 stack BE, có folder match | Load trực tiếp |
| Architecture nêu stack nhưng không có folder match (vd "Vue.js" mà không có `stacks/vuejs/`) | Nói rõ: "Chưa có conventions cho [stack]. Áp dụng shared conventions. Muốn tạo `stacks/[stack]/rules.md`?" |
| Architecture nêu >1 stack FE hoặc >1 stack BE (vd "Next.js web + React Native mobile") và user không nêu rõ đang làm phần nào | Hỏi MỘT câu: "Architecture có [X] và [Y], bạn đang code phần nào?" Dừng chờ |
| Không có § Architecture hoặc không có CLAUDE.md | List các folder trong `stacks/` và hỏi user chọn. Dừng chờ |

### Bước 3: Load conventions

- Frontend → đọc `stacks/<fe-stack>/rules.md`
- Backend → đọc `stacks/<be-stack>/rules.md`
- Cả hai → đọc cả hai
- Viết giao diện → đọc thêm đúng một file bộ UI (`ui-shadcn.md` hoặc `ui-antd.md`) trong cùng folder stack FE theo dòng "UI kit" trong Architecture

### Bước 4: Áp dụng

Áp dụng conventions khi viết/review code. Không cần trích dẫn lại rules trong chat — cứ làm theo.

## Shared conventions (mọi stack)

### API contract

- REST, JSON. Endpoint prefix: `/api/`
- List trả paginated: `{ "content": [...], "page": 0, "size": 20, "totalElements": 100 }`
- Error format: `{ "error": "NOT_FOUND", "message": "...", "status": 404 }`
- Auth: JWT Bearer token trong header `Authorization`

### Git

- Conventional commits: `feat(product): add SKU management`, `fix(order): correct inventory deduction`
- 1 PR = 1 feature hoặc 1 fix

### Docker

- Mỗi service có Dockerfile riêng, multi-stage build
- Env: `.env` (gitignore) + `.env.example` (commit) làm template

## Thêm stack mới

Tạo file `stacks/<stack-name>.md` với conventions. Cập nhật CLAUDE.md § Architecture. Skill tự load đúng file.

<!-- skill-standard-exempt: lightweight router — verification is implicit: code follows loaded stack rules -->

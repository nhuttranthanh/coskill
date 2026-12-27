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

1. Đọc CLAUDE.md § Architecture để biết project dùng stack gì.
2. Xác định user đang làm gì: frontend, backend, hay cả hai.
3. Load file tương ứng từ `stacks/`:
   - Frontend → đọc `stacks/nextjs/rules.md` (hoặc file stack FE khác nếu Architecture nêu)
   - Backend → đọc `stacks/springboot/rules.md` (hoặc file stack BE khác nếu Architecture nêu)
   - Cả hai → đọc cả hai
   - Viết giao diện → đọc thêm đúng một file bộ UI (`ui-shadcn.md` hoặc `ui-antd.md`) trong cùng folder stack FE theo dòng "UI kit" trong Architecture
4. Áp dụng conventions khi viết/review code. Không cần trích dẫn lại rules trong chat — cứ làm theo.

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

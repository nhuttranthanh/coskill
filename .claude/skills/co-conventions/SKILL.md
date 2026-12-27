---
name: co-conventions
description: "Coding conventions cho project. Load đúng stack rules (Next.js, Spring Boot, v.v.) từ CLAUDE.md § Architecture. Dùng khi viết code, review code, tạo file mới. Triggers: conventions, coding rules, review code, style guide."
metadata:
  version: 1.1.0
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

### Bước 2.5: Resolve UI kit

Khi task liên quan đến giao diện (viết UI, review component, tạo page):

1. **Architecture chốt rõ 1 kit** (vd `UI kit: shadcn/ui`) → load `stacks/ui/ui-<slug>.md`
2. **Architecture không chốt hoặc nêu nhiều kit** → scan:

   ```bash
   ls stacks/ui/ui-*.md
   ```

   - 0 file → skip UI conventions
   - 1 file → load file đó
   - \>1 file → hỏi MỘT câu: "Có [list UI kits], project này dùng bộ nào?" Dừng chờ
3. **Không có § Architecture** → dùng kết quả scan ở trên

UI kit files nằm trong `stacks/ui/` (dùng chung cho mọi FE stack), không gắn vào folder stack FE cụ thể.

### Bước 3: Load conventions

- Frontend → đọc `stacks/<fe-stack>/rules.md`
- Backend → đọc `stacks/<be-stack>/rules.md`
- Cả hai → đọc cả hai
- Viết giao diện → đọc thêm file UI kit đã resolve ở Bước 2.5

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

- **Stack FE/BE:** tạo folder `stacks/<stack-name>/rules.md` với conventions
- **UI kit:** tạo file `stacks/ui/ui-<kit-slug>.md` (dùng chung cho mọi FE stack)
- Cập nhật CLAUDE.md § Architecture. Skill tự load đúng file

<!-- skill-standard-exempt: lightweight router — verification is implicit: code follows loaded stack rules -->

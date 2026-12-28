---
name: co-implement
description: "Implement task từ plan spec (T*.md), hoặc resume task đang doing. Load đúng stack conventions (Next.js, Spring Boot, Docker, UI kit) từ CLAUDE.md § Architecture rồi code theo spec. Triggers: implement, code task, làm task, T1.1, \"implement spec\", \"code theo plan\", \"tiếp tục task\", \"resume task\", \"continue task\". Skip khi chưa có plan (dùng co-planning) hoặc đang so sánh hướng (dùng co-brainstorming)."
metadata:
  version: 1.1.0
  category: implementation
  tags: [implement, coding, conventions, nextjs, springboot, docker]
---

# Co-Implement

Implement task từ plan spec. Đọc spec → load conventions đúng stack → viết code → verify theo nghiệm thu.

## When to Use

Khi user muốn implement một task cụ thể từ plan: "implement T1.1", "code task T2.3", "làm task Docker setup".

**Skip** khi user đang so sánh hướng (→ co-brainstorming) hoặc muốn chia task (→ co-planning).

## Authority

- **Được:** tạo/sửa file trong workspace theo spec § Files, chạy build/test/lint commands, đổi spec status
- **Không được:** xóa file ngoài spec, sửa CLAUDE.md, commit/push, deploy, sửa nội dung spec ngoài `status:`
- **Hỏi trước:** tạo file ngoài spec § Files, chạy command có side-effect (migration, seed data)

## Bước 0: Xác định output directory

```bash
if [ -f .claude-plugin/plugin.json ]; then
  COSKILL_BASE=""
elif grep -q 'coskill-dir:' CLAUDE.md 2>/dev/null; then
  COSKILL_BASE="$(grep -m1 'coskill-dir:' CLAUDE.md | sed 's/.*coskill-dir: *//' | tr -d '[:space:]')/"
else
  COSKILL_BASE=".coskill/"
fi
PLAN_DIR="${COSKILL_BASE}plans"
```

## Bước 1: Chọn spec

| Tình huống | Hành động |
|---|---|
| User nêu task id (T1.1, T2.3...) | Tìm file `specs/T*` matching trong `$PLAN_DIR/*/specs/`. Nếu match nhiều plan → liệt kê kèm plan title, hỏi chọn. Dừng chờ |
| User nêu plan + task | Tìm trong plan đó |
| Không rõ plan nào | Liệt kê plan `status: active`, hỏi chọn. Dừng chờ |
| Không rõ task nào | Liệt kê task `status: pending` trong plan, hỏi chọn. Dừng chờ |

Khi đã chọn:

1. Đọc `plan.md` cùng folder để lấy context: Goal, Approach, Assumptions — ảnh hưởng cách implement
2. Đọc cả file spec
3. Kiểm tra `depends_on` — nếu task phụ thuộc task khác chưa `done`, cảnh báo user

Đổi spec status ngay khi bắt đầu:

| Status hiện tại | Hành động |
|---|---|
| `pending` | Đổi → `doing` |
| `doing` | Giữ nguyên — task đang resume, không reset |
| `done` | Hỏi user: "Task đã done, muốn làm lại?" Dừng chờ |

## Bước 2: Load conventions

Đọc CLAUDE.md § Architecture để biết stack. Load rules theo thứ tự:

### 2.1: Resolve stack

Từ § Architecture, xác định stack FE và BE. `stacks/` nằm trong **skill directory** (cùng cấp với SKILL.md này), không phải workspace. Dùng Read tool với path tuyệt đối từ skill base directory để đọc rules.

| Tình huống | Hành động |
|---|---|
| Architecture nêu stack, có folder match trong `stacks/` | Read `stacks/<stack>/rules.md` từ skill directory |
| Architecture nêu stack nhưng không có folder | Nói rõ: "Chưa có conventions cho [stack]. Dùng best practices chung" |
| Nhiều stack cùng loại, user không nêu rõ | Hỏi MỘT câu: "Đang code phần nào?" Dừng chờ |
| Không có § Architecture | Hỏi user stack gì. Dừng chờ |

Chỉ load rules cho stack liên quan đến spec hiện tại (spec FE → load FE rules, spec BE → load BE rules).

### 2.2: Resolve UI kit

Khi spec liên quan đến giao diện:

1. Architecture chốt rõ 1 kit → load `stacks/ui/ui-<slug>.md`
2. Không chốt → scan `ls stacks/ui/ui-*.md`: 0 file → skip; 1 file → load; >1 file → hỏi MỘT câu. Dừng chờ

### 2.3: Resolve Docker

Khi spec liên quan đến Docker (Dockerfile, compose, `.dockerignore`):

1. Architecture nêu Docker → load `stacks/docker/rules.md`
2. Không nêu nhưng spec yêu cầu Docker → load rules, gợi ý thêm Docker vào Architecture
3. Không có `stacks/docker/rules.md` → dùng shared Docker conventions bên dưới

Sau khi load, resolve repo structure:

| Tín hiệu | Kết luận |
| --- | --- |
| CLAUDE.md nêu "monorepo" hoặc FE+BE cùng repo | **Monorepo** — dùng section Monorepo trong Docker rules |
| CLAUDE.md nêu "multi-repo" hoặc FE, BE repo riêng | **Multi-repo** — dùng section Multi-repo trong Docker rules |
| Không rõ | Hỏi MỘT câu: "FE và BE cùng repo hay khác repo?" Dừng chờ |

### 2.4: Đọc code hiện có + patterns

Trước khi viết code mới, tìm file cùng loại trong project (cùng module, cùng layer) → đọc làm mẫu để giữ consistency.

- **Có file tương tự** → đọc file đó, viết theo cùng style. Không cần patterns.md
- **Chưa có file tương tự** → đọc `stacks/<stack>/patterns.md` từ skill directory cho mục liên quan

## Bước 3: Implement

Dựa vào spec § Chi tiết + conventions đã load:

1. **Đọc spec kỹ:** mục tiêu, context, chi tiết, files dự kiến
2. **Viết code** theo conventions. Không trích dẫn rules trong chat — cứ làm theo
3. **Tuân thủ spec § Files:** tạo/sửa đúng file spec liệt kê. Không thêm file ngoài spec trừ khi cần thiết (và nói rõ lý do)
4. **Multi-repo:** nếu spec ghi "mở workspace X" → nói user chuyển workspace, không code file ngoài workspace hiện tại

## Bước 4: Verify

Chạy từng điều trong spec § Nghiệm thu:

- Lệnh → chạy và kiểm tra output
- Thao tác → thực hiện và xác nhận
- Quan sát → kiểm tra trực tiếp

Khi tất cả nghiệm thu pass → đổi spec `status: doing` → `done`.

Khi có nghiệm thu fail → sửa code, chạy lại. Nếu không sửa được → báo user, giữ `status: doing`.

## Bước 5: Báo cáo

Chat reply ngắn gọn:
- Task id + tên
- Files đã tạo/sửa (danh sách)
- Nghiệm thu: pass/fail
- Task tiếp theo nên làm (nếu có task pending trong cùng phase)

Không commit trừ khi user yêu cầu.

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
- **Docker:** sửa `stacks/docker/rules.md` — dùng chung cho mọi project có Docker

## Red Flags — Dừng khi nhận ra

| Đang nghĩ | Vấn đề |
|---|---|
| "Viết thêm file ngoài spec" | Spec là scope. Nếu thiếu file → báo user sửa spec trước |
| "Skip nghiệm thu, code đúng rồi" | Luôn chạy verify. Code "trông đúng" không phải evidence |
| "Task phụ thuộc chưa done nhưng code trước cho nhanh" | Cảnh báo user. Có thể code nhưng verify sẽ không đủ |
| "Sửa code ngoài scope spec" | Không refactor, không thêm feature ngoài spec |

## Don't

- Implement không có spec — yêu cầu chạy co-planning trước
- Sửa nội dung spec ngoài dòng `status:`
- Thêm feature/refactor ngoài scope spec
- Bỏ qua conventions đã load

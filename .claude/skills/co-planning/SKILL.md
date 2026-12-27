---
name: co-planning
description: "Turn a saved brainstorm from brainstorms/ into a step-by-step plan saved in plans/, following CLAUDE.md item 8. Use when the user wants to plan, break down, or turn a brainstorm or chosen approach into tasks or phases. Triggers: plan, make a plan, roadmap, \"lập kế hoạch\", \"lên kế hoạch\", \"chia task\", \"từ brainstorm này\". Skip when the user is still comparing options (use co-brainstorming) or asks to implement something directly."
---

# Co-Planning Skill

Biến một brainstorm đã lưu thành kế hoạch thực hiện. Brainstorm trả lời "nên đi hướng nào"; plan trả lời "làm gì, theo thứ tự nào, khi nào là xong". Plan không bắt đầu implement.

## When to Use

Activate khi user đã có (hoặc nhắc tới) một brainstorm và muốn biến nó thành việc cần làm: "lập kế hoạch", "chia task", "plan from brainstorm X", "làm theo hướng đã chọn thế nào".

**Skip** khi user vẫn đang so sánh hướng đi (hand off sang co-brainstorming), hoặc muốn implement ngay một việc cụ thể (làm trực tiếp).

## Bước 0: Xác định output directory (làm TRƯỚC mọi thứ)

```bash
if [ -f .claude-plugin/plugin.json ]; then
  # Đang trong repo coskill → root
  COSKILL_BASE=""
elif grep -q 'coskill-dir:' CLAUDE.md 2>/dev/null; then
  COSKILL_BASE="$(grep -m1 'coskill-dir:' CLAUDE.md | sed 's/.*coskill-dir: *//' | tr -d '[:space:]')/"
else
  # Plugin workspace → KHÔNG BAO GIỜ dùng root
  COSKILL_BASE=".coskill/"
fi
BRAINSTORM_DIR="${COSKILL_BASE}brainstorms"
PLAN_DIR="${COSKILL_BASE}plans"
```

**KHÔNG BAO GIỜ tạo `brainstorms/` hoặc `plans/` ở root** khi đang chạy như plugin trong workspace khác.

## Bước 1: Chọn brainstorm (CLAUDE.md mục 8)

Để chọn file, chỉ cần đọc YAML header (từ dòng `---` đầu đến `---` thứ hai); khi đã chọn, đọc cả file. Giá trị có thể có hoặc không có dấu ngoặc kép (`status: active` và `status: "active"` là như nhau).

| Tình huống | Hành động |
|---|---|
| User nêu file (path, id, hoặc mô tả chỉ khớp title của đúng một file active) | Dùng file đó; nói rõ tên file ở dòng thứ hai của reply (gộp luôn dòng "dùng bản mới hơn" nếu có) để user sửa nếu nhầm |
| Không nêu, hoặc mô tả khớp nhiều file | Liệt kê brainstorm `status: active`, hỏi chọn cái nào rồi **dừng chờ trả lời**. Không bao giờ tự chọn cái mới nhất |
| File được chọn đã bị file khác `refines:` (thường là `superseded`) | Đi theo chuỗi tới file cuối (`grep -l 'refines: *"\?<id>' brainstorms/*.md`, lặp lại tới khi hết) và dùng file đó; nói một dòng "dùng bản mới hơn: …". Đọc các file trước trong chuỗi để lấy ràng buộc user đã nêu |
| File đã `status: planned` | Tìm plan cũ (`grep -rl 'source: *"\?<id>' "$PLAN_DIR"/*/plan.md 2>/dev/null`). User yêu cầu làm lại hoặc sửa plan: viết plan mới với `refines: <id plan cũ>`, đổi plan cũ thành `status: superseded`. Không thì đưa path plan cũ và hỏi có muốn làm lại không |
| Không có brainstorm active nào | Nói vậy và gợi ý chạy co-brainstorming trước. Không viết plan khi không có nguồn |

Lệnh liệt kê (mỗi dòng: id, title) — dùng `$BRAINSTORM_DIR` từ Bước 0:

```bash
for f in "$BRAINSTORM_DIR"/*_brainstorm.md; do
  [ -f "$f" ] || continue
  h=$(sed -n '2,/^---$/p' "$f")
  echo "$h" | grep -qE '^status: *"?active"?[[:space:]]*$' || continue
  echo "$(echo "$h" | sed -n 's/^id: *"\{0,1\}\([0-9]*\).*/\1/p') | $(echo "$h" | sed -n 's/^title: *//p' | sed 's/^"//; s/"$//')"
done
```

Khi hỏi: đánh số danh sách, mỗi dòng gồm title và ngày giờ đọc từ id (`20261222215318` → 22/12/2026 21:53) để phân biệt các title trùng nhau. Đây là câu hỏi duy nhất của lượt đó.

## Bước 2: Phân loại

Dòng đầu chat: `Level: simple` hoặc `Level: complex (lý do)`, theo Model policy trong CLAUDE.md.

Plan là lúc bắt đầu commit, nên xét lại level thay vì chép level của brainstorm. Plan là **complex** khi có bước sẽ implement phần bảo mật (password, session, token, phân quyền), migration hoặc xóa dữ liệu thật, xử lý tiền hay dữ liệu người dùng thật, hoặc kiến trúc nhiều team cùng build. Brainstorm simple vẫn có thể thành plan complex, và ngược lại. Complex thì gọi advisor một lần trước khi chốt plan.

## Bước 2.5: Infrastructure options

Trước khi chọn hướng, xác định infrastructure cho dự án:

1. **Đọc CLAUDE.md § Architecture** — tìm keyword "Docker", "Docker Compose", "container"
1. **Check brainstorm** — brainstorm nguồn đã có task Docker setup chưa? Nếu có → dùng task đó làm cơ sở, không tạo thêm task trùng
1. **Resolve:**

| Tình huống | Hành động |
| --- | --- |
| Architecture nêu rõ Docker/Docker Compose | Ghi nhận: plan sẽ có task Docker setup ở Phase 1. Không cần hỏi |
| Architecture không nêu Docker | Hỏi MỘT câu: "Dự án có dùng Docker Compose cho dev environment không?" Dừng chờ |
| User chọn Có | Plan thêm task Docker Compose setup vào đầu Phase 1. Nếu brainstorm không nhắc Docker → lấy danh sách service từ Architecture (vd: backend, frontend, db, redis) để xác định cần bao nhiêu Dockerfile |
| User chọn Không | Skip Docker. Ghi vào `## Assumptions`: "Không dùng Docker — user tự quản lý runtime. Nếu đổi ý thì thêm task Docker setup vào Phase 1" |

1. **Khi Docker được chọn**, resolve repo structure:

| Tín hiệu | Kết luận |
| --- | --- |
| CLAUDE.md nêu "monorepo" hoặc FE+BE cùng repo | **Monorepo** — compose + Dockerfile cùng repo |
| CLAUDE.md nêu "multi-repo" hoặc FE, BE là repo riêng | **Multi-repo** — compose ở folder cha hoặc repo infra, mỗi repo có Dockerfile riêng |
| Không rõ | Hỏi MỘT câu: "FE và BE cùng repo hay khác repo?" Dừng chờ |

1. **Task Docker Compose** phải:
   - Là task đầu tiên của Phase 1 (các task khác depends_on nó)
   - Bao gồm: `docker-compose.yml`, Dockerfile cho mỗi service, `.env.example`, healthcheck
   - **Monorepo:** 1 task duy nhất, tất cả file trong cùng repo
   - **Multi-repo:** tách task theo workspace — T1.1 compose + `.env` (ở folder cha/infra repo), T1.2 Dockerfile BE (ở BE repo), T1.3 Dockerfile FE (ở FE repo). Mỗi spec ghi rõ "mở workspace X để làm task này"
   - Nghiệm thu: `docker compose up` chạy tất cả services, `docker compose ps` hiển thị healthy

## Bước 3: Chọn hướng

- **Mặc định** là Recommended Approach của brainstorm. User chỉ định scenario khác thì dùng scenario đó và ghi lại.
- **Recommended nêu hai hướng** ("Scenario 1 hoặc 2", "Vercel hoặc Netlify"): chọn hướng khớp ràng buộc user đã nêu; nếu ngang nhau, chọn hướng rẻ và dễ đổi hơn. Ghi lý do ở `## Approach` và ghi hướng kia vào `## Assumptions` (khi nào nên đổi).
- **Câu hỏi chưa trả lời** trong brainstorm (vd "dùng một hay nhiều thiết bị"): không hỏi lại cả danh sách. Chọn giả định rẻ và dễ đảo ngược nhất mà Recommended gợi ý, ghi vào `## Assumptions` kèm "nếu sai thì đổi gì". Chỉ hỏi khi không viết được Phase 1 nếu thiếu câu trả lời, và tối đa MỘT câu.
- **Không đoán** (như co-brainstorming): không bịa số liệu, phí, quy định. Độ lớn task ghi S/M/L thay vì số ngày. Điều cần xác minh ghi rõ ai/đâu xác minh.

## Bước 4: Viết plan

Tạo folder `$PLAN_DIR/YYYYMMDDHHMMSS_<slug>_plan/` (timestamp từ `date +%Y%m%d%H%M%S`; `<slug>` lowercase, dấu gạch ngang, không dấu tiếng Việt, tối đa 4 từ — tự suggest từ goal/brainstorm title; `$PLAN_DIR` từ Bước 0 — `.coskill/plans/` khi plugin, `plans/` khi trong repo coskill). Viết bằng ngôn ngữ của brainstorm nguồn. Cấu trúc output:

```text
$PLAN_DIR/<timestamp>_<slug>_plan/
  plan.md              ← tổng quan: goal, approach, phases, risks
  specs/
    T1.1_<slug>.md     ← spec chi tiết cho từng task
    T1.2_<slug>.md
    T2.1_<slug>.md
    ...
```

`<slug>` là tên task viết thường, dấu gạch ngang, không dấu tiếng Việt (vd `T1.1_tao-schema-db.md`, `T2.3_api-login.md`).

### plan.md — tổng quan

```markdown
---
id: "<timestamp>"
title: <tên plan>
source: "<id brainstorm>"
approach: <hướng đã chọn, một dòng>
level: simple | complex (lý do)
status: active
refines: <id plan cũ>   # chỉ khi làm lại plan
---
# Plan: <title>

## Goal
[1-2 câu: kết quả cuối cùng, gắn với goal của brainstorm]

## Approach
[Hướng đã chọn và lý do, 2-3 câu. Hướng bị loại: một dòng mỗi cái nếu lý do đáng nhớ]

## Assumptions
[Mỗi giả định một dòng, kèm "nếu sai thì đổi gì". Bỏ section nếu không có]

## Scope
- **Làm:** ...
- **Để sau:** ...

## Phases

### Phase 1: <tên> — <kết quả dùng được>
| Task | Cỡ | Mô tả | Spec |
|------|----|-------|------|
| T1.1 | S | <tên task ngắn> | [specs/T1.1_<slug>.md](specs/T1.1_<slug>.md) |
| T1.2 | M | <tên task ngắn> | [specs/T1.2_<slug>.md](specs/T1.2_<slug>.md) |

### Phase 2: <tên> — <kết quả dùng được>
| Task | Cỡ | Mô tả | Spec |
|------|----|-------|------|
| T2.1 | M | <tên task ngắn> | [specs/T2.1_<slug>.md](specs/T2.1_<slug>.md) |

## Risks & Checks
[Rủi ro → cách giảm hoặc điều cần xác minh. Simple: bỏ nếu không có rủi ro thật]

## Done when
[Tiêu chí cho cả plan, kiểm tra được]
```

### specs/T*.md — spec cho từng task

```markdown
---
id: T1.1
plan: "<plan-id>"
title: "<tên task>"
size: S | M | L
status: pending
depends_on: []          # bỏ trống nếu không phụ thuộc task khác
---
# T1.1: <tên task>

## Mục tiêu
[Task này cho ra gì, vì sao cần — 1-2 câu]

## Context
[Phase nào, sau task nào (nếu có), input cần gì từ bước trước]

## Chi tiết
[Cụ thể cần làm gì — đủ rõ để ngồi code mà không cần đọc lại plan.md.
Liệt kê các bước nhỏ nếu task là M; nếu S thì 1-2 câu là đủ]

## Files
[Mỗi file một dòng: path — tạo mới / sửa — mô tả ngắn.
File có thật trong repo hoặc file sẽ tạo mới; repo chưa có code thì ghi "(dự kiến)".
Việc không đụng file (DNS, dashboard) ghi "không đổi file: <làm ở đâu>"]

## Nghiệm thu
- [ ] [Điều kiểm tra được bằng lệnh, thao tác, hoặc quan sát cụ thể]
- [ ] [1-3 điều; spec cần quá 3 thì tách task]
```

### Quy tắc chung

**Phases:**
- 2-4 phase; mỗi phase kết thúc bằng thứ **dùng hoặc kiểm tra được**, không phải "setup xong".

**Tasks & Specs:**
- Thường 2-6 task mỗi phase, xếp theo thứ tự phụ thuộc; không thêm task chỉ để đủ số. Đánh số `T<phase>.<số>`.
- Mỗi task tạo một file spec riêng. Một task đủ nhỏ để làm xong trong một lượt làm việc; spec cần quá 3 điều nghiệm thu thì tách task.
- **Cỡ:** S = một thay đổi nhỏ ở một chỗ; M = vài file hoặc cần thử nhiều trường hợp; L = nên tách thành nhiều task trước khi làm.
- **depends_on:** chỉ ghi khi task cần kết quả của task khác, kể cả task ở phase trước; không ghi khi chỉ là thứ tự làm.
- **Files:** chỉ ghi file có thật trong repo hoặc file sẽ tạo mới. Không bịa tên file đang có.
- **Nghiệm thu:** mỗi điều kiểm tra được bằng một lệnh, một thao tác, hoặc một quan sát cụ thể ("tải lại trang vẫn còn dữ liệu"), không phải "chạy tốt".
- **Chi tiết:** phần quan trọng nhất — viết đủ rõ để implement mà không cần quay lại đọc brainstorm hay plan.md. Ghi rõ input/output, edge case cần xử lý, pattern hoặc convention cần tuân theo.
- Đưa đường lui (rollback, export, abstraction layer) mà brainstorm nhắc tới vào thành task, đừng chỉ ghi trong Risks.
- Complex: mỗi bước bảo mật hoặc dữ liệu thật có task kiểm tra riêng (test, review, backup trước khi chạy).

**Status trên spec:** `pending` → `doing` → `done`. Chỉ skill viết status ban đầu là `pending`; user hoặc agent implement sẽ cập nhật khi làm.

## Bước 5: Cập nhật và trả lời

1. Đổi `status:` của brainstorm nguồn thành `planned`. Chỉ sửa dòng đó, giữ kiểu ngoặc kép đang dùng. File trước trong chuỗi `refines` giữ nguyên `superseded`.
2. Chat reply bằng ngôn ngữ của user, bắt đầu bằng dòng `Level:`, rồi ngắn gọn: brainstorm nguồn, hướng đã chọn, mỗi phase một dòng (kèm số task và tổng cỡ), giả định chính, path folder plan. Không dán cả plan, không đưa YAML header vào chat.
3. Không commit, không bắt đầu implement trừ khi user yêu cầu.

## Red Flags — Dừng khi nhận ra

| Đang nghĩ | Vấn đề |
|---|---|
| "Chắc user muốn cái mới nhất" | Mục 8 cấm. Liệt kê và hỏi |
| "Hỏi lại mấy câu cuối brainstorm cho chắc" | Ghi giả định; chỉ hỏi một câu khi Phase 1 phụ thuộc vào nó |
| "Brainstorm simple nên plan cũng simple" | Xét lại: plan là lúc commit |
| "Task: setup project" | Không kiểm tra được. Phase phải ra thứ dùng được |
| "Nghiệm thu: hoạt động đúng" | Không kiểm tra được. Ghi lệnh, thao tác hoặc kết quả cụ thể |
| "Khoảng 3 ngày" | Không đoán thời gian. Dùng S/M/L |
| "Viết luôn code cho Phase 1" | Plan không implement |

## Don't

- Tự chọn brainstorm khi user không nêu
- Viết plan cho hướng khác Recommended mà không nói lý do
- Sửa nội dung brainstorm ngoài dòng `status:`
- Thêm section không earn its place

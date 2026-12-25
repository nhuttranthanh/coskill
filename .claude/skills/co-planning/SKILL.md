---
name: co-planning
description: "Turn a saved brainstorm from brainstorms/ into a step-by-step plan saved in plans/, following CLAUDE.md item 8. Use when the user wants to plan, break down, or turn a brainstorm or chosen approach into tasks or phases. Triggers: plan, make a plan, roadmap, \"lập kế hoạch\", \"lên kế hoạch\", \"chia task\", \"từ brainstorm này\". Skip when the user is still comparing options (use co-brainstorming) or asks to implement something directly."
---

# Co-Planning Skill

Biến một brainstorm đã lưu thành kế hoạch thực hiện. Brainstorm trả lời "nên đi hướng nào"; plan trả lời "làm gì, theo thứ tự nào, khi nào là xong". Plan không bắt đầu implement.

## When to Use

Activate khi user đã có (hoặc nhắc tới) một brainstorm và muốn biến nó thành việc cần làm: "lập kế hoạch", "chia task", "plan from brainstorm X", "làm theo hướng đã chọn thế nào".

**Skip** khi user vẫn đang so sánh hướng đi (hand off sang co-brainstorming), hoặc muốn implement ngay một việc cụ thể (làm trực tiếp).

## Bước 1: Chọn brainstorm (CLAUDE.md mục 8)

Để chọn file, chỉ cần đọc YAML header (từ dòng `---` đầu đến `---` thứ hai); khi đã chọn, đọc cả file. Giá trị có thể có hoặc không có dấu ngoặc kép (`status: active` và `status: "active"` là như nhau).

| Tình huống | Hành động |
|---|---|
| User nêu file (path, id, hoặc mô tả chỉ khớp title của đúng một file active) | Dùng file đó; nói rõ tên file ở dòng thứ hai của reply (gộp luôn dòng "dùng bản mới hơn" nếu có) để user sửa nếu nhầm |
| Không nêu, hoặc mô tả khớp nhiều file | Liệt kê brainstorm `status: active`, hỏi chọn cái nào rồi **dừng chờ trả lời**. Không bao giờ tự chọn cái mới nhất |
| File được chọn đã bị file khác `refines:` (thường là `superseded`) | Đi theo chuỗi tới file cuối (`grep -l 'refines: *"\?<id>' brainstorms/*.md`, lặp lại tới khi hết) và dùng file đó; nói một dòng "dùng bản mới hơn: …". Đọc các file trước trong chuỗi để lấy ràng buộc user đã nêu |
| File đã `status: planned` | Tìm plan cũ (`grep -rl 'source: *"\?<id>' plans/ 2>/dev/null`). User yêu cầu làm lại hoặc sửa plan: viết plan mới với `refines: <id plan cũ>`, đổi plan cũ thành `status: superseded`. Không thì đưa path plan cũ và hỏi có muốn làm lại không |
| Không có brainstorm active nào | Nói vậy và gợi ý chạy co-brainstorming trước. Không viết plan khi không có nguồn |

Lệnh liệt kê (mỗi dòng: id, title):

```bash
for f in brainstorms/*_brainstorm.md; do
  h=$(sed -n '2,/^---$/p' "$f")
  echo "$h" | grep -qE '^status: *"?active"?[[:space:]]*$' || continue
  echo "$(echo "$h" | sed -n 's/^id: *"\{0,1\}\([0-9]*\).*/\1/p') | $(echo "$h" | sed -n 's/^title: *//p' | sed 's/^"//; s/"$//')"
done
```

Khi hỏi: đánh số danh sách, mỗi dòng gồm title và ngày giờ đọc từ id (`20261222215318` → 22/12/2026 21:53) để phân biệt các title trùng nhau. Đây là câu hỏi duy nhất của lượt đó.

## Bước 2: Phân loại

Dòng đầu chat: `Level: simple` hoặc `Level: complex (lý do)`, theo Model policy trong CLAUDE.md.

Plan là lúc bắt đầu commit, nên xét lại level thay vì chép level của brainstorm. Plan là **complex** khi có bước sẽ implement phần bảo mật (password, session, token, phân quyền), migration hoặc xóa dữ liệu thật, xử lý tiền hay dữ liệu người dùng thật, hoặc kiến trúc nhiều team cùng build. Brainstorm simple vẫn có thể thành plan complex, và ngược lại. Complex thì gọi advisor một lần trước khi chốt plan.

## Bước 3: Chọn hướng

- **Mặc định** là Recommended Approach của brainstorm. User chỉ định scenario khác thì dùng scenario đó và ghi lại.
- **Recommended nêu hai hướng** ("Scenario 1 hoặc 2", "Vercel hoặc Netlify"): chọn hướng khớp ràng buộc user đã nêu; nếu ngang nhau, chọn hướng rẻ và dễ đổi hơn. Ghi lý do ở `## Approach` và ghi hướng kia vào `## Assumptions` (khi nào nên đổi).
- **Câu hỏi chưa trả lời** trong brainstorm (vd "dùng một hay nhiều thiết bị"): không hỏi lại cả danh sách. Chọn giả định rẻ và dễ đảo ngược nhất mà Recommended gợi ý, ghi vào `## Assumptions` kèm "nếu sai thì đổi gì". Chỉ hỏi khi không viết được Phase 1 nếu thiếu câu trả lời, và tối đa MỘT câu.
- **Không đoán** (như co-brainstorming): không bịa số liệu, phí, quy định. Độ lớn task ghi S/M/L thay vì số ngày. Điều cần xác minh ghi rõ ai/đâu xác minh.

## Bước 4: Viết plan

Lưu vào `plans/YYYYMMDDHHMMSS_plan.md` (timestamp từ `date +%Y%m%d%H%M%S`; tạo folder nếu chưa có). Viết bằng ngôn ngữ của brainstorm nguồn.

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

## Steps
### Phase 1: <tên> — <kết quả dùng được>
- [ ] **T1.1 <task>** (S/M/L)
  - **Mục tiêu:** [một câu: task này cho ra gì, vì sao cần]
  - **File:** [file sẽ tạo/sửa trong project mà plan nhắm tới; "(dự kiến)" ghi một lần cuối dòng khi project chưa có code; việc không đụng file (DNS, dashboard) ghi "không đổi file: <làm ở đâu>"]
  - **Nghiệm thu:** [1-3 điều kiểm tra được, mỗi điều một dòng con]
  - **Phụ thuộc:** [T1.x cần xong trước; bỏ dòng nếu không có]

## Risks & Checks
[Rủi ro → cách giảm hoặc điều cần xác minh. Simple: bỏ nếu không có rủi ro thật]

## Done when
[Tiêu chí cho cả plan, kiểm tra được]
```

Quy tắc cho Steps:
- 2-4 phase; mỗi phase kết thúc bằng thứ **dùng hoặc kiểm tra được**, không phải "setup xong".
- Thường 2-6 task mỗi phase, xếp theo thứ tự phụ thuộc; không thêm task chỉ để đủ số. Đánh số `T<phase>.<số>` để task khác và Risks tham chiếu được.
- Mỗi task là một spec nhỏ với đủ 4 dòng con ở trên (Phụ thuộc có thể bỏ). Một task đủ nhỏ để làm xong trong một lượt làm việc; spec cần quá 3 điều nghiệm thu thì tách task.
- **Cỡ:** S = một thay đổi nhỏ ở một chỗ; M = vài file hoặc cần thử nhiều trường hợp; L = nên tách thành nhiều task trước khi làm.
- **Phụ thuộc:** chỉ ghi khi task cần kết quả của task khác, kể cả task ở phase trước; không ghi khi chỉ là thứ tự làm.
- **File:** chỉ ghi file có thật trong repo hoặc file sẽ tạo mới. Không bịa tên file đang có; repo chưa có code thì ghi tên dự kiến kèm "(dự kiến)".
- **Nghiệm thu:** mỗi điều kiểm tra được bằng một lệnh, một thao tác, hoặc một quan sát cụ thể ("tải lại trang vẫn còn dữ liệu"), không phải "chạy tốt".
- Đưa đường lui (rollback, export, abstraction layer) mà brainstorm nhắc tới vào thành task, đừng chỉ ghi trong Risks.
- Complex: mỗi bước bảo mật hoặc dữ liệu thật có task kiểm tra riêng (test, review, backup trước khi chạy).

## Bước 5: Cập nhật và trả lời

1. Đổi `status:` của brainstorm nguồn thành `planned`. Chỉ sửa dòng đó, giữ kiểu ngoặc kép đang dùng. File trước trong chuỗi `refines` giữ nguyên `superseded`.
2. Chat reply bằng ngôn ngữ của user, bắt đầu bằng dòng `Level:`, rồi ngắn gọn: brainstorm nguồn, hướng đã chọn, mỗi phase một dòng, giả định chính, path file plan. Không dán cả plan, không đưa YAML header vào chat.
3. Không tạo file khác, không commit, không bắt đầu implement trừ khi user yêu cầu.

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

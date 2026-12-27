---
id: "20261227140015"
slug: brainstorm-input-constraints
title: "Input Constraints cho Co-Brainstorming Skill"
request: "Skill /co-brainstorming cần ràng buộc input cho việc yêu cầu của người dùng — đảm bảo output brainstorm chất lượng bằng cách đảm bảo input đủ tốt"
level: simple
status: planned
---

# Input Constraints cho Co-Brainstorming Skill

## Vấn đề

Skill co-brainstorming hiện nhận request tự do — không có cơ chế nào đảm bảo user cung cấp đủ context. "Bước 0: Đọc trước khi hỏi" dựa hoàn toàn vào khả năng model tự suy luận từ CLAUDE.md và conversation. Khi skill chạy cross-project (via plugin), CLAUDE.md có thể chưa đầy đủ hoặc chưa tồn tại.

Hệ quả: user nói "brainstorm auth" mà không nêu stack, team size, timeline → output generic, không gắn với ràng buộc thực tế.

## Scenarios

### Scenario 1: Implicit Extraction — Skill tự đào từ context có sẵn

Giữ nguyên flow hiện tại nhưng bổ sung **checklist nội bộ** ở Bước 0. Skill phải đọc CLAUDE.md, conversation history, và files hiện có để tự trích xuất: tech stack, team size, constraints, goal. Nếu thiếu item nào trong checklist → đó là câu hỏi duy nhất skill được hỏi (đã có rule "tối đa MỘT câu").

**Phù hợp khi:** skill chạy trong project đã có CLAUDE.md đầy đủ (như coskill hiện tại). User không bị gián đoạn.

**Trade-off:** phụ thuộc vào CLAUDE.md có đầy đủ hay không. Project mới chưa có CLAUDE.md thì skill vẫn thiếu context mà không biết hỏi gì.

### Scenario 2: Minimum Viable Context — Skill chặn khi thiếu 3 trường bắt buộc

Thêm bước validation trước Bước 1. Skill yêu cầu 3 trường tối thiểu:
- **Goal**: muốn giải quyết gì
- **Constraints**: giới hạn gì — team, budget, timeline, tech stack
- **Context**: đang ở đâu — project mới, refactor, migration, phase nào

Nếu user không nêu và không tìm được từ CLAUDE.md → skill trả lời bằng MỘT câu hỏi gộp cả 3 trường thiếu, format rõ ràng để user điền.

**Phù hợp khi:** skill dùng cross-project (plugin), không biết trước CLAUDE.md có gì. Đảm bảo output không bao giờ generic.

**Trade-off:** thêm 1 round-trip nếu user input quá ngắn. Nhưng round-trip này rẻ hơn nhiều so với brainstorm generic rồi phải refine.

### Scenario 3: Progressive Enrichment — Brainstorm trước, refine sau

Skill chạy ngay với bất kỳ input nào, nhưng **đánh dấu rõ assumptions** đã dùng. Cuối output, thay vì 1 câu hỏi mở, skill nêu: "Output này dựa trên assumptions: [A, B, C]. Nếu sai, nói tôi sửa — hoặc chạy lại với constraints cụ thể hơn." User refine bằng cách nêu thêm constraints → skill tạo brainstorm mới với `refines:` link.

**Phù hợp khi:** user muốn explore nhanh, chưa biết rõ constraints. Phong cách "think fast, refine later".

**Trade-off:** output đầu có thể generic, cần 2+ rounds để đạt chất lượng. Nhưng user không bị block bởi câu hỏi.

## Recommended Approach

**Scenario 2 (Minimum Viable Context)** kết hợp Scenario 1 — lý do:

1. Skill đã là plugin cross-project, không thể giả sử CLAUDE.md luôn đầy đủ
2. 3 trường (goal, constraints, context) là minimum cần thiết — không phải template nặng mà chỉ là gate nhẹ
3. Flow kết hợp:
   - Skill đọc CLAUDE.md + user input + conversation trước (Scenario 1)
   - Nếu đủ 3 trường → chạy luôn, không hỏi
   - Nếu thiếu → hỏi MỘT câu gộp các trường thiếu (giữ rule "tối đa MỘT câu" hiện có)
4. Không biến thành form 10 câu hỏi — chỉ gate nhẹ rồi chạy

### Thay đổi cụ thể trong skill

Thêm **Bước 0.5: Validate Minimum Context** sau Bước 0:

```
### Bước 0.5: Validate Minimum Context

Sau khi đọc CLAUDE.md và conversation, kiểm tra 3 trường:
- **Goal**: user muốn giải quyết/khám phá gì? (từ request hoặc conversation)
- **Constraints**: có ít nhất 1 ràng buộc cụ thể? (tech stack, team size, timeline, budget — từ CLAUDE.md hoặc request)
- **Context**: project đang ở phase nào? (mới, đang build, refactor — từ CLAUDE.md hoặc files hiện có)

| Tình huống | Hành động |
|---|---|
| Đủ cả 3 | Tiếp Bước 1. Ghi tóm tắt 3 trường ở đầu analysis (nội bộ, không hiện chat) |
| Thiếu 1-2 trường | Hỏi MỘT câu gộp các trường thiếu, nêu rõ từng trường cần gì. Dừng chờ trả lời |
| Thiếu cả 3 (request quá ngắn) | Hỏi MỘT câu: "Để brainstorm cụ thể hơn, cho tôi biết: (1) goal — muốn giải quyết gì, (2) constraints — giới hạn gì (stack, team, timeline), (3) context — project đang ở đâu" |

Rule: câu hỏi này KHÔNG tính vào quota "MỘT câu hỏi" ở Recommended — đây là validation đầu vào, không phải câu hỏi phân tích.
```

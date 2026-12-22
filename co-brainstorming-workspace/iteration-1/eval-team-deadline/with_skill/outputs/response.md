# Response: Team chậm deadline liên tục

Level: simple

---

# Cải thiện quy trình làm việc để không bị chậm deadline

## Problem & Goal Summary

Team liên tục chậm deadline — triệu chứng này thường bắt nguồn từ một trong ba gốc rễ: ước tính sai thời gian, luồng công việc không rõ ràng, hoặc tắc nghẽn giao tiếp. Mục tiêu là xác định đúng nguyên nhân và áp dụng thay đổi nhỏ nhất có thể mà tạo ra hiệu quả lớn nhất — tránh overhaul toàn bộ quy trình vì dễ gây mệt mỏi hơn là giúp ích.

## Scenarios & Solutions

**Scenario 1: Retrospective nhanh + root cause analysis (Quick Win)**
Dành 30 phút cuối tuần hoặc cuối sprint để cả team trả lời 3 câu: deadline nào bị trễ, trễ ở bước nào, do đâu. Dùng mẫu đơn giản (Notion, Google Docs, hoặc sticky notes). Không phán xét — chỉ quan sát. Sau 2–3 tuần, pattern sẽ nổi rõ. Phù hợp khi team chưa có thói quen phân tích, cần dữ liệu trước khi thay đổi.

**Scenario 2: Chia nhỏ task + buffer time (Process Fix)**
Nhiều team trễ vì task quá lớn và không có buffer. Quy tắc: mọi task > 1 ngày phải được chia nhỏ; mỗi milestone cộng thêm 20–30% buffer. Dùng công cụ sẵn có (Jira, Linear, Trello, thậm chí Google Sheet). Thay đổi nhỏ trong cách breakdown công việc, tác động lớn đến predictability.

**Scenario 3: WIP limit + daily standup cải tiến (Flow Optimization)**
Nếu mọi người cùng lúc làm quá nhiều việc (WIP cao), năng suất giảm do context switching. Đặt giới hạn: mỗi người không làm quá 2–3 task song song. Standup chuyển từ "hôm nay tôi làm gì" sang "có blocker nào không, ai cần giúp". Phù hợp team đã có một công cụ quản lý task và muốn tăng flow thực sự.

**Scenario 4: Definition of Done + handoff rõ ràng (Clarity Fix)**
Trễ deadline thường xảy ra ở khâu handoff: dev xong nhưng QA chưa biết, design approve nhưng không có spec cụ thể. Viết DoD (Definition of Done) cho mỗi loại task — ví dụ: "feature done = code reviewed + test pass + staging deploy + PM confirm". Giảm mạnh thời gian chờ đợi và làm lại.

**Scenario 5: Sprint planning nghiêm túc hơn (Capacity Planning)**
Nếu team dùng sprint/iteration nhưng thường xuyên overcommit, vấn đề nằm ở planning. Áp dụng velocity-based planning: tính capacity thực tế (giờ làm việc trừ meeting, review, interruption), chỉ nhận task vừa capacity. Dùng story point hoặc giờ ước tính, so sánh estimate vs actual sau mỗi sprint để cải thiện dần.

**Scenario 6: Thay đổi văn hóa — đặt deadline thực tế thay vì deadline lý tưởng (Culture Shift)**
Đôi khi deadline trễ vì ban đầu đặt deadline không thực tế — do áp lực từ trên hoặc thiếu pushback. Giải pháp: tạo thói quen negotiate deadline trước khi commit, PM/Lead làm buffer giữa business pressure và team, và chuyển dần từ "deadline fix" sang "deadline là estimate + communication". Phù hợp khi vấn đề gốc rễ là văn hóa, không phải công cụ.

## Key Considerations

- **Chẩn đoán trước khi điều trị**: Trừ khi bạn đã biết nguyên nhân gốc rễ, hãy bắt đầu bằng Scenario 1 để thu thập dữ liệu — không nên áp giải pháp khi chưa biết bệnh.
- **Tránh thay đổi đồng thời nhiều thứ**: Áp dụng một thay đổi, chạy 2–3 tuần, quan sát, rồi mới thêm. Thay đổi quá nhiều cùng lúc sẽ không biết cái gì có tác dụng.
- **Công cụ không phải vấn đề**: Jira hay Notion hay Trello đều không quan trọng bằng team discipline. Đừng tốn thời gian setup công cụ mới nếu chưa xử lý process.
- **Độ trễ từ đâu?**: Phân biệt "trễ vì estimate sai" vs "trễ vì scope creep" vs "trễ vì blocker không được xử lý nhanh" — mỗi loại cần giải pháp khác nhau.

## Recommended Approach

Bắt đầu với **Scenario 1 (Retrospective + root cause)** để xác định đúng vấn đề, kết hợp song song **Scenario 2 (chia nhỏ task + buffer)**. Hai thứ này có thể áp dụng ngay tuần sau mà không cần đầu tư công cụ hay training. Sau 3–4 tuần, nếu vấn đề nằm ở flow thì thêm Scenario 3; nếu nằm ở handoff thì thêm Scenario 4. Scenario 5 và 6 phù hợp hơn khi team đã ổn định process cơ bản và muốn tối ưu tiếp.

---

*Brainstorm saved to: brainstorms/20261220224200_brainstorm.md*

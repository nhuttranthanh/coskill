# Team chậm deadline liên tục — Cải thiện quy trình làm việc

## Vấn đề cốt lõi

Trước khi đưa ra giải pháp, cần xác định nguyên nhân gốc rễ vì "chậm deadline" thường đến từ nhiều nguồn khác nhau:

- **Ước lượng thời gian không chính xác** — task thực tế mất gấp đôi so với dự kiến
- **Scope creep** — yêu cầu thay đổi hoặc mở rộng giữa chừng
- **Dependencies bị blocking** — chờ người khác, chờ approval, chờ thông tin
- **Quá tải công việc** — team nhận nhiều task hơn capacity thực tế
- **Thiếu visibility** — không ai biết ai đang làm gì, bottleneck ở đâu
- **Interrupt & context switching** — họp đột xuất, Slack ping liên tục, task mới chen ngang

---

## Các cải thiện theo nhóm

### 1. Làm rõ trước khi bắt đầu

- Mỗi task phải có **Definition of Done** rõ ràng trước khi bắt đầu sprint/iteration
- Ai giao việc phải trả lời được: deliverable là gì, ai review, deadline là khi nào
- Nếu yêu cầu chưa rõ → không estimate, không commit deadline

### 2. Estimate thực tế hơn

- Thêm buffer 20–30% vào mọi estimate (mọi người đều optimistic)
- Dùng **historical data**: task tương tự trước đây mất bao lâu thực tế
- Tách nhỏ task: task nào ước lượng >2 ngày thường là chưa được phân tích đủ
- Estimate cả **review time và integration time**, không chỉ coding/thực hiện

### 3. Tăng visibility trong team

- Dùng một công cụ duy nhất (Jira, Linear, Trello, Notion…) — tránh track việc ở nhiều nơi
- **Daily standup ngắn** (15 phút): hôm qua làm gì, hôm nay làm gì, có gì đang block
- Quy tắc: nếu bị block quá 2 tiếng → escalate ngay, không âm thầm chờ
- Status của task phải cập nhật real-time, không chờ đến cuối ngày

### 4. Kiểm soát scope và ưu tiên

- Mỗi sprint/tuần có **priority rõ ràng** — top 3 việc phải xong là gì
- Yêu cầu mới phát sinh giữa sprint → vào backlog, không tự động chen vào sprint hiện tại
- Product owner / team lead phải là người quyết định đánh đổi, không để dev tự quyết

### 5. Retrospective sau mỗi lần trễ

- Không blame cá nhân — tìm nguyên nhân hệ thống
- Hỏi: "Quy trình nào khiến việc này xảy ra?" thay vì "Ai làm chậm?"
- Mỗi retrospective ra 1–2 action item cụ thể, có người chịu trách nhiệm

---

## Gợi ý ưu tiên triển khai

| Bước | Hành động | Thời gian thấy kết quả |
|------|-----------|------------------------|
| 1 | Thêm buffer 20% vào tất cả estimate từ sprint tới | Ngay sprint sau |
| 2 | Quy tắc escalate khi blocked >2 tiếng | Tuần tới |
| 3 | Retrospective 30 phút sau sprint này | Cuối sprint này |
| 4 | Khóa scope sprint — việc mới vào backlog | Sprint sau |
| 5 | Review lại capacity: team đang chạy ở bao nhiêu % | Tháng này |

---

## Lưu ý

Cải thiện quy trình là quá trình lặp — không có "silver bullet". Quan trọng nhất là **chọn 1–2 thứ để thay đổi trước**, đo kết quả, rồi điều chỉnh tiếp. Thay đổi quá nhiều cùng lúc thường dẫn đến không thay đổi được gì.

Nếu bạn chia sẻ thêm về team (quy mô, loại dự án, deadline đang bị trễ bao nhiêu %), mình có thể gợi ý cụ thể hơn.

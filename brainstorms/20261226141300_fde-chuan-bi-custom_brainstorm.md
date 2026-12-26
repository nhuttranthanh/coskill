---
id: "20261226141300"
slug: fde-chuan-bi-custom
title: "Chuẩn bị vai trò FDE — Xây giải pháp custom từ đầu cho khách hàng"
request: "chuẩn bị vai trò FDE cho dự án xây giải pháp custom từ đầu"
level: simple
status: superseded
refines: "20261226140814"
---

# Chuẩn bị vai trò FDE — Xây giải pháp custom từ đầu

## Bối cảnh

FDE xây custom solution khác hoàn toàn với FDE triển khai platform có sẵn. Không có sản phẩm nền để dựa vào — bạn phải: nghe khách → phân tích bài toán → thiết kế kiến trúc → code → bàn giao. Mọi thứ bắt đầu từ zero, nên kỹ năng cần rộng hơn và vai trò gần với **technical consultant + engineer** hơn là "người triển khai".

## Scenarios — Các hướng chuẩn bị

### 1. Chuẩn bị kỹ năng Discovery (hiểu bài toán khách hàng)

Đây là kỹ năng quan trọng nhất mà kỹ sư thường thiếu — vì ở công ty mình, PM/BA làm phần này. Ở vai trò FDE, bạn phải tự làm.

**Cần học gì:**

- **Đặt câu hỏi đúng**: khách thường nói "tôi muốn app quản lý kho" — nhưng vấn đề thật có thể là "tôi không biết hàng tồn bao nhiêu vì 3 chi nhánh dùng 3 Excel khác nhau". FDE phải đào sâu từ yêu cầu bề mặt đến vấn đề gốc.
- **Mapping nghiệp vụ**: vẽ được workflow hiện tại của khách (họ đang làm thủ công thế nào), xác định điểm đau (pain point), rồi mới nghĩ đến giải pháp phần mềm.
- **Xác định scope**: khách hàng thường muốn "tất cả" — FDE phải giúp họ ưu tiên: MVP giải quyết vấn đề nào trước, phase 2 làm gì, cái nào không nên làm.

**Cách rèn luyện:**

- Thực hành với người thật: nhờ bạn bè/đồng nghiệp mô tả công việc hàng ngày, bạn vẽ lại workflow và xác định pain point.
- Đọc "The Mom Test" (Rob Fitzpatrick) — sách mỏng, dạy cách hỏi khách hàng mà không bị dẫn dắt bởi câu trả lời lịch sự.

### 2. Chuẩn bị kỹ năng kiến trúc giải pháp (Solution Design)

Khách đưa bài toán → bạn phải nhanh chóng hình dung được giải pháp kỹ thuật tổng thể, không phải ngồi research 2 tuần mới trả lời được.

**Cần học gì:**

- **Kiến trúc "đủ dùng"**: FDE custom project thường là team nhỏ (1–5 người), deadline ngắn. Không cần microservice, không cần over-engineer. Cần biết khi nào monolith là đủ, khi nào tách service, khi nào dùng serverless.
- **Tech stack linh hoạt**: nắm vững 1 stack chính (ví dụ: Next.js + PostgreSQL + cloud provider), nhưng hiểu đủ rộng để chọn stack phù hợp bài toán khách — có dự án cần mobile, có dự án cần real-time, có dự án nặng data.
- **Prototype nhanh**: khả năng dựng demo/mockup trong 1–3 ngày để khách thấy và góp ý sớm, thay vì code 2 tháng rồi mới demo.
- **Estimation**: ước lượng thời gian + chi phí — kỹ năng khó nhất nhưng quan trọng vì khách cần biết trước khi commit. Thường dùng T-shirt sizing (S/M/L) cho từng feature, rồi quy ra ngày.

**Cách rèn luyện:**

- Lấy 5–10 bài toán thực tế (app quản lý kho, booking hệ thống, dashboard báo cáo) → tự thiết kế kiến trúc + chọn tech stack + ước lượng timeline trong 30 phút mỗi bài.
- Xây 2–3 side project nhỏ end-to-end (từ database → API → UI → deploy) để quen quy trình đầy đủ.

### 3. Chuẩn bị kỹ năng giao tiếp + quản lý kỳ vọng

FDE là người duy nhất đứng giữa khách hàng và code. Giao tiếp kém = hiểu sai yêu cầu = code sai = mất thời gian + mất lòng tin.

**Cần học gì:**

- **Nói chuyện kỹ thuật với người không kỹ thuật**: "API trả về 500" phải dịch thành "hệ thống đang gặp lỗi, tôi cần 2 giờ để sửa". Không dùng jargon khi nói với business owner.
- **Quản lý kỳ vọng**: nói rõ cái gì làm được, cái gì không, cái gì cần thêm thời gian. "Được, nhưng thêm feature này cần thêm 1 tuần" tốt hơn nhiều so với "được" rồi trễ deadline.
- **Demo thường xuyên**: mỗi tuần hoặc 2 tuần demo cho khách 1 lần — họ thấy tiến độ, góp ý sớm, không bị bất ngờ ở cuối dự án.
- **Viết tài liệu vừa đủ**: document kiến trúc tổng quan, hướng dẫn deploy, hướng dẫn sử dụng — để khi bàn giao, team khách tự vận hành được.

**Cách rèn luyện:**

- Tập trình bày giải pháp kỹ thuật cho người không tech trong 5 phút — nếu họ hiểu, bạn đã làm đúng.
- Viết weekly update ngắn (3–5 bullet) cho dự án hiện tại — quen tay để khi sang FDE đã thành thói quen.

### 4. Chuẩn bị quy trình làm việc FDE (workflow thực tế)

Một dự án FDE custom thường đi qua các phase sau — hiểu trước để không bỡ ngỡ:

| Phase | Thời gian (tuỳ dự án) | FDE làm gì |
| --- | --- | --- |
| **Discovery** | 1–2 tuần | Gặp khách, hiểu bài toán, vẽ workflow hiện tại, xác định scope MVP |
| **Proposal** | 2–3 ngày | Viết đề xuất: giải pháp kỹ thuật, tech stack, timeline, chi phí ước tính |
| **Design & Prototype** | 1–2 tuần | Wireframe/mockup → prototype clickable → demo cho khách confirm |
| **Build** | 4–12 tuần | Code, test, demo mỗi tuần/2 tuần, nhận feedback, adjust |
| **Bàn giao** | 1–2 tuần | Deploy lên môi trường khách, viết tài liệu, đào tạo, support ban đầu |
| **Hậu triển khai** | Ongoing | Fix bug, hỗ trợ, có thể phase 2 |

## Recommended Approach

Bắt đầu chuẩn bị theo thứ tự ưu tiên:

1. **Discovery trước** (Scenario 1) — đây là điểm khác biệt lớn nhất giữa engineer thường và FDE. Nếu hiểu sai bài toán thì code giỏi đến mấy cũng vô nghĩa. Đọc "The Mom Test" + thực hành hỏi 2–3 người về workflow công việc của họ.

2. **Solution Design** (Scenario 2) — xây 2–3 mini project end-to-end và tập estimate. Khi vào dự án thật, bạn cần phản xạ nhanh "bài toán này dùng stack gì, mất bao lâu".

3. **Giao tiếp** (Scenario 3) — rèn song song trong quá trình làm việc hiện tại: tập demo, tập viết update ngắn, tập giải thích kỹ thuật cho non-tech.

4. **Workflow** (Scenario 4) — đọc hiểu flow, nhưng sẽ học nhanh nhất khi vào dự án thật.

Bạn có biết trước dự án FDE sắp tới thuộc domain/ngành nào không (tài chính, logistics, healthcare, …)? Domain knowledge sẽ là lợi thế lớn nếu chuẩn bị trước.

---
id: "20261226145325"
slug: fde-tech-stack-ban-le
title: "FDE đề xuất tech stack cho dự án bán lẻ"
request: "FDE tự đề xuất tech stack — cách chọn và trình bày cho khách"
level: simple
status: superseded
refines: "20261226142701"
---

# FDE đề xuất tech stack cho dự án bán lẻ

## Nguyên tắc chọn tech stack khi là FDE

FDE không chọn tech stack theo sở thích cá nhân — mà chọn dựa trên **ràng buộc của khách và dự án**. Trước khi đề xuất bất cứ gì, cần trả lời được 4 câu hỏi:

| Câu hỏi | Ảnh hưởng đến lựa chọn |
| --- | --- |
| **Ai sẽ maintain sau khi FDE rời đi?** | Nếu team in-house của khách dùng PHP → chọn stack PHP dù bạn thích Node. Nếu không có team → cần stack đơn giản, dễ tuyển người |
| **Budget bao nhiêu?** | Budget nhỏ → ưu tiên open-source, cloud free-tier, ít service. Budget lớn → có thể dùng managed service |
| **Timeline bao lâu?** | 2 tháng → framework có sẵn nhiều thứ (Laravel, Next.js). 6+ tháng → linh hoạt hơn |
| **Quy mô dự kiến?** | 1 cửa hàng ≠ chuỗi 50 cửa hàng. Đừng over-engineer cho quy mô nhỏ |

## Scenarios — Các hướng tech stack cho bán lẻ

### 1. Monolith đơn giản — Phù hợp 1–5 cửa hàng, team nhỏ

```
Frontend: React hoặc Vue (SPA)
Backend:  Laravel (PHP) hoặc Express/NestJS (Node)
Database: PostgreSQL
POS:      Web-based POS (chạy trên tablet/PC tại quầy)
Hosting:  1 VPS hoặc cloud nhỏ (DigitalOcean, AWS Lightsail)
```

**Ưu điểm:** Triển khai nhanh, dễ debug, dễ bàn giao, chi phí thấp (~$20–50/tháng hosting). Phần lớn phần mềm bán lẻ VN (KiotViet, Sapo) bắt đầu từ kiến trúc tương tự.

**Nhược điểm:** Nếu mạng cửa hàng mất → POS không dùng được (trừ khi làm offline mode). Scale lên 50+ cửa hàng sẽ cần refactor.

**Khi nào FDE đề xuất:** Khách mới bắt đầu, chưa có team kỹ thuật, muốn thấy sản phẩm chạy trong 2–3 tháng.

### 2. Monolith + Offline-first POS — Phù hợp cửa hàng mạng không ổn định

```
Frontend: React/Vue (admin web)
POS app:  Electron hoặc React Native (chạy local trên thiết bị)
Backend:  NestJS hoặc Laravel
Database: PostgreSQL (server) + SQLite/IndexedDB (POS local)
Sync:     Queue-based sync khi có mạng (mỗi POS đẩy transactions lên server)
Hosting:  Cloud (cần uptime cao vì nhiều POS đẩy data về)
```

**Ưu điểm:** Cửa hàng vẫn bán được khi mất mạng — rất quan trọng ở VN (mạng cửa hàng hay chập chờn). Dữ liệu sync khi có mạng lại.

**Nhược điểm:** Phức tạp hơn nhiều — phải xử lý conflict khi sync (2 cửa hàng bán cùng SKU cuối cùng trong kho). Cần thời gian phát triển gấp 1.5–2× so với scenario 1.

**Khi nào FDE đề xuất:** Khách có cửa hàng ở vùng mạng yếu, hoặc khách nói rõ "mất mạng vẫn phải bán được".

### 3. Microservices — Phù hợp chuỗi lớn, có team kỹ thuật

```
API Gateway:  Kong hoặc custom
Services:     Inventory Service, Order Service, Customer Service, Report Service
Frontend:     React (admin) + React Native (POS mobile)
Database:     PostgreSQL per-service, Redis cho cache/session
Queue:        RabbitMQ hoặc AWS SQS (xử lý đơn hàng, sync tồn kho)
Hosting:      Kubernetes hoặc ECS (cần DevOps)
```

**Ưu điểm:** Scale từng phần độc lập, team lớn làm song song, dễ tích hợp thêm module mới.

**Nhược điểm:** Cần ít nhất 2–3 dev + 1 DevOps. Chi phí infrastructure cao hơn ($200–500+/tháng). Over-kill cho chuỗi < 10 cửa hàng.

**Khi nào FDE đề xuất:** Khách là chuỗi lớn (20+ cửa hàng), có team IT riêng, budget từ vài trăm triệu trở lên, timeline 6+ tháng.

## Cách FDE trình bày tech stack cho khách

Khách không quan tâm bạn dùng PostgreSQL hay MySQL. Họ quan tâm:

1. **"Mất bao lâu để có sản phẩm dùng được?"** → Nêu timeline rõ ràng: MVP trong X tuần, full trong Y tháng.
2. **"Tốn bao nhiêu tiền mỗi tháng để vận hành?"** → Ước tính chi phí hosting/cloud cụ thể.
3. **"Nếu bạn không làm nữa thì ai maintain?"** → Giải thích stack phổ biến, dễ tuyển dev.
4. **"Nếu tôi mở thêm 10 cửa hàng thì sao?"** → Giải thích khả năng scale.

Quy tắc: **trình bày bằng ngôn ngữ kinh doanh, không bằng ngôn ngữ kỹ thuật.** Viết 1 trang tóm tắt: timeline, chi phí, rủi ro, khả năng mở rộng. Đính kèm sơ đồ kiến trúc đơn giản nếu cần.

## Recommended Approach

Với người mới chuẩn bị FDE cho bán lẻ:

**Bắt đầu từ Scenario 1 (Monolith đơn giản).** Lý do:
- Nắm được toàn bộ flow nghiệp vụ từ đầu đến cuối trước khi tách nhỏ.
- Phần lớn khách bán lẻ SME ở VN phù hợp với quy mô này.
- Khi đã hiểu rõ, chuyển sang Scenario 2 hoặc 3 chỉ là thêm layer — không phải học lại.

**Stack gợi ý để bắt đầu thực hành:**
- **Next.js** (full-stack React) hoặc **Laravel** (nếu quen PHP) — cả hai đều có ecosystem lớn, nhiều tài liệu tiếng Việt.
- **PostgreSQL** — miễn phí, mạnh hơn MySQL cho các bài toán inventory (row-level locking, JSONB cho flexible product attributes).
- **Vercel/Railway** (Next.js) hoặc **DigitalOcean** (Laravel) để deploy nhanh.

Bạn hiện tại đang quen với tech stack nào nhất — để tôi gợi ý cụ thể hơn cho stack phù hợp?

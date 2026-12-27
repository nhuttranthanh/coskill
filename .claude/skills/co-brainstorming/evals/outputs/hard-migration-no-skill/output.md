# Output: Hard Migration Case — No Skill

**Prompt:** "Hệ thống đang chạy PostgreSQL với bảng orders 50 triệu rows. Team muốn chuyển sang MongoDB vì cần flexible schema cho product catalog. Nhưng orders table có foreign key tới 5 bảng khác, và hệ thống đang serve 10K requests/giây. Giúp tôi explore các cách migration khác nhau — tôi muốn hiểu trade-off trước khi quyết định."

---

## Các hướng migration PostgreSQL -> MongoDB

### Option 1: Big Bang Migration
Dừng hệ thống, migrate toàn bộ data, chuyển sang MongoDB.

**Trade-offs:**
- Downtime có thể tính bằng giờ hoặc ngày với 50M rows
- Rủi ro rất cao — không rollback dễ
- Đơn giản về mặt kỹ thuật nhất
- **Không khả thi** với hệ thống 10K req/s production

### Option 2: Strangler Fig Pattern (Dần dần thay thế)
Chạy song song cả hai hệ thống, dần dần chuyển traffic.

**Cách làm:**
- Viết lớp abstraction layer phía trên
- New writes đi vào cả PostgreSQL và MongoDB (dual write)
- Migrate reads từng phần sang MongoDB
- Backfill data lịch sử song song

**Trade-offs:**
- Phức tạp hơn — phải maintain data consistency giữa 2 DB
- Thời gian dài hơn (vài tuần đến vài tháng)
- Rủi ro thấp hơn nhiều, có thể rollback
- Chi phí hạ tầng tăng gấp đôi trong giai đoạn chuyển tiếp

### Option 3: Chỉ migrate Product Catalog, giữ Orders ở PostgreSQL
Nhận ra rằng vấn đề thực sự là "flexible schema cho product catalog" — không phải orders.

**Cách làm:**
- Product catalog -> MongoDB (flexible schema)
- Orders table -> giữ ở PostgreSQL
- Dùng application-level join thay vì foreign key
- Orders chỉ lưu `product_id` (string), không foreign key cứng

**Trade-offs:**
- Giải quyết đúng bài toán ban đầu
- Ít rủi ro nhất
- Orders vẫn có ACID transactions
- Mất đi database-level referential integrity cho product references
- **Đây thường là lựa chọn đúng nhất**

### Option 4: PostgreSQL JSONB Column
Thêm JSONB column vào product catalog trong PostgreSQL thay vì chuyển sang MongoDB.

**Trade-offs:**
- Zero migration risk
- Vẫn có ACID, foreign keys, transactions
- Flexible schema cho product attributes
- Performance với JSONB indexing khá tốt
- Không cần học/maintain thêm một database mới
- Giới hạn hơn MongoDB về query flexibility
- **Đáng xem xét nghiêm túc nếu team chưa có MongoDB expertise**

---

## Vấn đề quan trọng cần làm rõ trước khi quyết định

1. **Foreign keys tới 5 bảng kia là gì?** Nếu chúng là orders -> users, orders -> products thì cách xử lý rất khác nhau.

2. **"Flexible schema" cụ thể là gì?** Product attributes thay đổi theo category? Hay orders cũng cần flexible? Nếu chỉ là product attributes, Option 3 hoặc 4 là đủ.

3. **Consistency requirement cho orders như thế nào?** Orders thường cần strong consistency và audit trail — MongoDB có thể serve điều này nhưng cần thiết kế cẩn thận hơn.

4. **Team có MongoDB experience không?** Migration kỹ thuật dễ hơn nhiều so với operational knowledge (indexing strategy, monitoring, backup).

---

## Khuyến nghị sơ bộ

Nếu mục tiêu là "flexible schema cho product catalog" thì **Option 3 (polyglot persistence)** thường là lựa chọn pragmatic nhất — giữ orders ở PostgreSQL vì orders cần ACID và audit trail, chuyển product catalog sang MongoDB vì nó thực sự benefit từ flexible schema.

Option 4 (JSONB) đáng thử trước nếu team muốn minimize operational complexity.

Option 1 và 2 (migrate toàn bộ orders) chỉ nên làm nếu có lý do rõ ràng tại sao orders table cần phải ở MongoDB — và với 10K req/s, cần plan rất chi tiết cho giai đoạn dual-write.

---

Bạn muốn đào sâu vào option nào, hay làm rõ thêm về foreign key structure trước?

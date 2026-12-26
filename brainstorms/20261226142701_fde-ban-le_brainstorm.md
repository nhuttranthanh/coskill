---
id: "20261226142701"
slug: fde-ban-le
title: "FDE domain bán lẻ — Nghiệp vụ cần hiểu và giải pháp thường gặp"
request: "chuẩn bị FDE cho domain quản lý bán lẻ"
level: simple
status: superseded
refines: "20261226141300"
---

# FDE domain bán lẻ — Nghiệp vụ cần hiểu và giải pháp thường gặp

## Nghiệp vụ cốt lõi của bán lẻ

Trước khi code bất cứ gì, FDE cần hiểu dòng chảy chính của bán lẻ — mọi phần mềm quản lý bán lẻ đều xoay quanh vòng lặp này:

```text
Nhập hàng → Tồn kho → Bán hàng → Thu tiền → Báo cáo
   ↑                                            |
   └──── Quyết định nhập tiếp dựa trên dữ liệu ┘
```

Các khái niệm bạn sẽ nghe khách nói hàng ngày:

| Thuật ngữ | Nghĩa | Vì sao quan trọng |
| --- | --- | --- |
| **SKU** (Stock Keeping Unit) | Mã định danh duy nhất cho mỗi sản phẩm (kể cả biến thể: size, màu) | 1 áo có 3 màu × 4 size = 12 SKU. Quản lý tồn kho theo SKU, không phải theo "sản phẩm" |
| **POS** (Point of Sale) | Điểm bán hàng — nơi xảy ra giao dịch (quầy thu ngân, app bán online) | FDE thường phải tích hợp hoặc xây POS — đây là trung tâm mọi dữ liệu bán hàng |
| **Tồn kho** (Inventory) | Số lượng hàng thực tế ở từng kho/cửa hàng tại thời điểm hiện tại | Pain point lớn nhất: tồn kho trên phần mềm khác số thực tế (do mất mát, nhập sai, chưa cập nhật) |
| **Đơn nhập** (Purchase Order - PO) | Đặt hàng từ nhà cung cấp | Liên quan đến: công nợ nhà cung cấp, giá nhập, lịch sử mua |
| **Đơn bán** (Sales Order) | Khách mua hàng — có thể tại quầy, online, hoặc qua đại lý | Mỗi đơn bán trừ tồn kho, cộng doanh thu, tạo công nợ nếu bán chịu |
| **Công nợ** (Accounts Receivable/Payable) | Tiền khách nợ mình (phải thu) và tiền mình nợ nhà cung cấp (phải trả) | Bán lẻ có bán sỉ/đại lý thì chắc chắn có công nợ — phức tạp hơn bán lẻ thuần |
| **Khuyến mãi** (Promotion) | Giảm giá, mua 1 tặng 1, combo, tích điểm | Logic phức tạp nhất trong bán lẻ — nhiều loại promo chồng nhau, có thời hạn, có điều kiện |
| **Báo cáo** (Reports) | Doanh thu, lợi nhuận, hàng bán chạy, hàng tồn lâu, hiệu quả nhân viên | Đây thường là lý do chính khách muốn có phần mềm — Excel không đáp ứng nổi |

## Scenarios — Bài toán khách bán lẻ thường đưa ra

### 1. "Tôi muốn quản lý bán hàng + tồn kho cho chuỗi cửa hàng"

Đây là bài toán phổ biến nhất. Khách đang dùng Excel hoặc phần mềm cũ, muốn hệ thống mới cho nhiều cửa hàng.

**Pain points thực tế mà FDE sẽ gặp:**
- Tồn kho mỗi cửa hàng khác nhau, cần đồng bộ real-time hoặc near real-time.
- Chuyển hàng giữa các cửa hàng (inter-store transfer) — xuất kho chỗ này, nhập kho chỗ kia, trạng thái "đang chuyển".
- Nhân viên cửa hàng chỉ thấy dữ liệu cửa hàng mình, chủ thấy tất cả (phân quyền theo cửa hàng).
- Bán offline (tại quầy) + bán online (Shopee, Lazada, website) → tồn kho phải trừ chung.

**Giải pháp FDE thường thiết kế:**
- Database trung tâm (cloud) → mỗi cửa hàng có POS client kết nối về.
- Tồn kho: mỗi SKU có số lượng per-location (cửa hàng A: 10, cửa hàng B: 5, kho chính: 50).
- Sync: webhook hoặc polling từ sàn TMĐT (Shopee/Lazada API) về hệ thống chính để trừ tồn kho.

### 2. "Tôi cần biết lãi lỗ chính xác"

Khách bán nhiều nhưng không biết lãi thật — vì giá nhập thay đổi mỗi đợt, có khuyến mãi, có chi phí vận hành.

**Pain points thực tế:**
- Giá vốn (COGS — Cost of Goods Sold): cùng sản phẩm nhưng nhập 3 đợt, 3 giá khác nhau → bán 1 cái thì giá vốn tính theo đợt nào? (phương pháp: FIFO, bình quân gia quyền, đích danh — cần confirm khách muốn dùng phương pháp nào, hoặc kế toán của họ quy định gì).
- Chi phí ẩn: thuê mặt bằng, lương nhân viên, hao hụt — khách thường quên tính.
- Khuyến mãi ăn vào lợi nhuận nhưng không ai đo xem promo nào hiệu quả.

**Giải pháp FDE thường thiết kế:**
- Mỗi đơn nhập ghi nhận giá vốn per-SKU per-lot.
- Mỗi đơn bán tự tính giá vốn theo phương pháp đã chọn → lợi nhuận gộp = doanh thu − giá vốn.
- Dashboard: doanh thu, giá vốn, lợi nhuận gộp, lợi nhuận ròng (sau chi phí) — theo ngày/tuần/tháng, theo cửa hàng, theo nhóm sản phẩm.

### 3. "Tôi muốn chăm sóc khách hàng + tích điểm"

Khách muốn giữ chân khách mua hàng qua loyalty program.

**Pain points thực tế:**
- Tích điểm: mỗi X đồng = 1 điểm, Y điểm = voucher Z đồng. Logic đơn giản nhưng edge case nhiều: trả hàng thì trừ điểm không? Điểm hết hạn không? Dùng điểm + voucher + giảm giá cùng lúc được không?
- Phân hạng khách (Silver/Gold/Platinum) dựa trên doanh số tích luỹ — reset hàng năm hay lifetime?
- SMS/Zalo thông báo: gửi promo đúng nhóm khách (mua nhiều, lâu không quay lại, sinh nhật).

**Giải pháp FDE thường thiết kế:**
- Bảng khách hàng + lịch sử giao dịch + bảng điểm/hạng.
- Rule engine đơn giản cho loyalty: JSON config cho các rule tích/trừ/hết hạn, không hard-code.
- Tích hợp Zalo OA hoặc SMS gateway cho notification.

## Recommended Approach

Thứ tự chuẩn bị cho FDE domain bán lẻ:

**1. Hiểu dòng chảy nghiệp vụ trước khi nghĩ đến code.** Đi thăm 1–2 cửa hàng bán lẻ (quần áo, điện thoại, tạp hoá — bất kỳ) và quan sát: nhập hàng thế nào, bán hàng thế nào, kiểm kho thế nào, chủ cửa hàng xem báo cáo ở đâu. 1 buổi quan sát thực tế giá trị hơn đọc 10 bài viết.

**2. Dùng thử 1–2 phần mềm bán lẻ có sẵn trên thị trường VN** (KiotViet, Sapo, Nhanh.vn — đều có bản dùng thử miễn phí). Mục đích không phải để copy, mà để hiểu: họ tổ chức dữ liệu thế nào, flow nhập hàng/bán hàng qua mấy bước, báo cáo gồm những gì. Đây là "nghiên cứu thị trường" nhanh nhất.

**3. Nắm vững 3 bài toán ở trên** — hầu hết khách bán lẻ sẽ hỏi ít nhất 1 trong 3. Khi discovery, bạn đã có khung sẵn để hỏi đúng câu hỏi (ví dụ: "Anh/chị tính giá vốn theo FIFO hay bình quân?" — một câu hỏi cho thấy bạn hiểu domain).

**4. Chuẩn bị tech stack phù hợp bán lẻ:**
- POS cần phản hồi nhanh (< 1 giây khi quét barcode → hiện giá) — cân nhắc offline-first nếu mạng cửa hàng không ổn định.
- Multi-location inventory là bài toán data consistency — hiểu cơ bản về concurrent update và inventory reservation.
- Báo cáo nặng aggregation — cân nhắc pre-computed report hoặc materialized view thay vì query real-time trên bảng transaction.

Bạn đã biết tech stack nào sẽ dùng cho dự án này chưa, hay phần đó cũng do FDE đề xuất?

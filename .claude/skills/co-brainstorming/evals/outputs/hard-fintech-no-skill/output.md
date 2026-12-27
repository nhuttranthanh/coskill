# Brainstorm: Tích hợp cổng thanh toán cho Fintech VN (Team 2 người, budget thấp)

**Prompt:** Tôi đang build app fintech cho thị trường VN, cần tích hợp cổng thanh toán hỗ trợ VNPay, MoMo, ZaloPay và thẻ quốc tế (Visa/Mastercard). Team 2 người, budget thấp. Giúp tôi brainstorm các approach khác nhau — từ self-host đến dùng payment aggregator. Cần biết phí mỗi cổng, rate limit, và yêu cầu pháp lý ở VN.

**Mode:** No skill (default Claude behavior)

---

Level: simple

Đây là câu hỏi brainstorm so sánh các approach — không có quyết định không thể đảo ngược nào ở đây, nên tôi sẽ xử lý trực tiếp.

---

## Bức tranh tổng quan

Bạn cần hỗ trợ 4 loại thanh toán: VNPay, MoMo, ZaloPay, Visa/Mastercard. Với team nhỏ và budget thấp, lựa chọn architecture có ảnh hưởng lớn đến chi phí vận hành, thời gian tích hợp, và rủi ro pháp lý.

---

## Các Approach

### Approach 1: Dùng Payment Aggregator (Khuyến nghị cho team nhỏ)

**Cách hoạt động:** Dùng một đơn vị trung gian (aggregator) đã tích hợp sẵn tất cả các cổng. Bạn chỉ gọi 1 API.

**Các nhà cung cấp phổ biến tại VN:**

| Nhà cung cấp | Phí giao dịch | Hỗ trợ cổng | Ghi chú |
|---|---|---|---|
| **PayOS** (by VPBank) | ~1.1–1.5% | VNPay, MoMo, ZaloPay, thẻ nội địa | Free setup, phổ biến với startup |
| **Stripe** | 2.9% + $0.30 | Visa/Mastercard chính (không có ví VN) | Cần entity nước ngoài hoặc đối tác |
| **OnePAY** | ~1.5–2.5% | VNPay, Visa/MC, một số ví | Có license TGTT tại VN |
| **VNPT Pay** | ~1–2% | VNPay, ví, thẻ | Phù hợp SME |
| **Napas 365** | ~0.5–1% (nội địa) | Thẻ ATM nội địa, QR | Rẻ nhất cho nội địa |

**Ưu điểm:**
- Tích hợp 1 lần, có tất cả
- Không cần lo compliance từng cổng
- Hỗ trợ kỹ thuật từ aggregator
- Thời gian tích hợp: 1–2 tuần

**Nhược điểm:**
- Phí cao hơn direct integration
- Phụ thuộc vào uptime của aggregator
- Ít control hơn về UX

---

### Approach 2: Direct Integration từng cổng

**Cách hoạt động:** Tích hợp trực tiếp với API của VNPay, MoMo, ZaloPay, và một payment gateway quốc tế (Stripe/Braintree).

**Chi tiết từng cổng:**

**VNPay:**
- Phí: ~1.1% (thẻ nội địa), ~2.2% (QR)
- Rate limit: Không public, thực tế ~100 req/s cho merchant thông thường
- Yêu cầu: Ký hợp đồng merchant trực tiếp với VNPay hoặc qua ngân hàng đối tác. Cần giấy phép ĐKKD.

**MoMo:**
- Phí: ~1.5–2% tùy loại giao dịch
- Rate limit: ~50–100 TPS (theo tài liệu dev)
- Yêu cầu: Đăng ký MoMo Business, xác minh KYC doanh nghiệp

**ZaloPay:**
- Phí: ~1.5–2%
- Rate limit: ~100 TPS
- Yêu cầu: Ký hợp đồng qua ZaloPay Business, cần ĐKKD

**Visa/Mastercard (qua Stripe):**
- Phí: 2.9% + $0.30/transaction (USD), hoặc local rates nếu dùng đối tác VN
- Rate limit: 100 req/s mặc định, có thể tăng
- Yêu cầu tại VN: Nếu collect tiền VNĐ từ user VN, cần đối tác có license TGTT (trung gian thanh toán) từ NHNN VN

**Ưu điểm:**
- Phí thấp hơn khi scale
- Full control UX và logic
- Có thể optimize từng cổng

**Nhược điểm:**
- Thời gian tích hợp: 1–3 tháng
- Phải maintain 4 integration riêng lẻ khi API thay đổi
- Phải xử lý compliance từng cổng
- Với team 2 người: **không khuyến nghị ở giai đoạn đầu**

---

### Approach 3: Hybrid — Aggregator + Direct cho cổng quan trọng nhất

**Cách hoạt động:** Dùng aggregator cho phần lớn, nhưng integrate trực tiếp cổng bạn dùng nhiều nhất (ví dụ: MoMo nếu user base trẻ).

**Ưu điểm:** Cân bằng giữa tốc độ và chi phí dài hạn.

**Nhược điểm:** Phức tạp hơn Approach 1 về mặt kỹ thuật.

---

### Approach 4: White-label từ Fintech khác

**Cách hoạt động:** Dùng SDK/white-label của một fintech đã có license (ví dụ: MOMO Business SDK, VNPay SDK embed vào app).

**Phù hợp khi:** Bạn không muốn xử lý tiền trực tiếp, chỉ redirect flow thanh toán.

---

## Yêu cầu Pháp lý tại VN (quan trọng)

Đây là phần **nhiều startup bỏ qua và gặp rắc rối**:

1. **Giấy phép Trung gian thanh toán (TGTT)** từ Ngân hàng Nhà nước VN:
   - Bắt buộc nếu bạn **giữ tiền** của user (escrow, ví, float)
   - Không cần nếu bạn chỉ **redirect** sang cổng thanh toán
   - Chi phí xin giấy phép: vài trăm triệu VNĐ, mất 6–12 tháng

2. **Nếu chỉ là merchant thông thường** (thu tiền cho dịch vụ của mình):
   - Không cần giấy phép TGTT
   - Chỉ cần ĐKKD, hợp đồng với aggregator/cổng thanh toán

3. **Thông tư 09/2020/TT-NHNN** và cập nhật: quy định về an toàn hệ thống thông tin trong lĩnh vực ngân hàng — cần lưu ý nếu lưu trữ dữ liệu thanh toán.

4. **PCI-DSS:** Nếu xử lý thẻ quốc tế trực tiếp (không qua tokenization của gateway), cần chứng chỉ PCI-DSS — rất tốn kém. Dùng aggregator giúp bạn tránh được yêu cầu này.

---

## So sánh tổng thể

| Tiêu chí | Aggregator | Direct | Hybrid |
|---|---|---|---|
| Thời gian tích hợp | 1–2 tuần | 1–3 tháng | 1–2 tháng |
| Phí giao dịch | Cao hơn 0.3–0.5% | Thấp nhất | Trung bình |
| Rủi ro pháp lý | Thấp (aggregator lo) | Cao | Trung bình |
| Phù hợp team 2 người | Rất tốt | Không khuyến nghị | Được |
| Chi phí setup | Thấp–Trung bình | Cao | Trung bình |

---

## Khuyến nghị

**Giai đoạn 1 (MVP, 0–6 tháng):** Dùng PayOS hoặc OnePAY — tích hợp nhanh, có đủ 4 loại thanh toán, không cần lo pháp lý riêng lẻ.

**Giai đoạn 2 (khi đã có traction):** Xem xét direct integration cổng có volume cao nhất để giảm phí. Lúc đó revenue đủ justify engineering time.

**Lưu ý quan trọng:** Làm rõ ngay từ đầu bạn có "giữ tiền" user không — nếu có, bài toán pháp lý thay đổi hoàn toàn và cần tư vấn pháp lý chuyên ngành fintech VN.

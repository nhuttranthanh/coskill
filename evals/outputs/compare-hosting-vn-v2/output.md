---
id: "20261222230245"
title: "VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-host cho SaaS B2B VN"
request: "So sánh VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-host cho SaaS B2B phục vụ 500 enterprise users ở VN, cần data residency trong nước, compliance nghiêm ngặt, team chỉ có 1 DevOps. Budget khoảng 50-100 triệu/tháng."
level: simple
status: active
---

# VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-host cho SaaS B2B VN

Level: simple — so sánh options, chưa commit build.

## Bảng So Sánh

Tiêu chí gắn với constraints: data residency VN, compliance, 1 DevOps, budget 50-100 triệu/tháng.

| Tiêu chí | VNG Cloud | FPT Cloud | AWS Singapore | Self-host |
|---|---|---|---|---|
| **Data residency VN** | Có (DC tại HCM, HN) | Có (DC tại HCM, HN) | Không — Singapore ≠ VN territory | Có — nếu thuê colocation VN |
| **Compliance VN (Nghị định 13, Thông tư 09...)** | Nhiều khả năng dễ audit hơn vì local | Nhiều khả năng dễ audit hơn vì local | Cần xác minh với luật sư — cross-border phức tạp | Phụ thuộc colocation provider — cần xác minh |
| **Managed services (K8s, DB, cache)** | Có (VKS, vDB, vCache) | Có (FKE, FDB) | Đầy đủ nhất (EKS, RDS, ElastiCache...) | Tự triển khai toàn bộ |
| **SLA uptime** | Cần confirm với VNG | Cần confirm với FPT | 99.9–99.99% (tùy service, có SLA rõ) | Phụ thuộc team và hardware |
| **Effort DevOps 1 người** | Thấp–trung (managed services giảm tải) | Thấp–trung | Thấp (automation tools tốt nhất) | Cao nhất — hạ tầng + OS + network |
| **Hỗ trợ tiếng Việt / enterprise support** | Có, local team | Có, local team | English-first, premium support tốn thêm phí | Phụ thuộc colocation |
| **Pricing ước tính** | Cần confirm trực tiếp với VNG | Cần confirm trực tiếp với FPT | Cần confirm — Singapore pricing + data transfer | CapEx cao ban đầu + OpEx thuê DC |
| **Vendor lock-in** | Trung bình | Trung bình | Cao (nếu dùng nhiều AWS-native services) | Thấp nhất |
| **Disaster recovery** | Cần confirm multi-DC option | Cần confirm multi-DC option | Multi-AZ built-in, dễ setup | Phức tạp — tự thiết kế |

> **Lưu ý:** Giá không được đoán — cần RFQ trực tiếp với VNG/FPT và AWS pricing calculator cho Singapore region. Compliance VN cần xác minh với luật sư CNTT/pháp lý chuyên về Nghị định 13/2023 và các quy định liên quan.

## Scenarios

### Scenario 1: VNG Cloud (Recommended baseline)

Triển khai toàn bộ trên VNG Cloud — VKS (managed K8s), vDB (managed PostgreSQL/MySQL), vCache (Redis), vStorage (S3-compatible).

**Phù hợp khi:** Data residency là hard requirement không thể thương lượng, cần pass audit nhanh, muốn hỗ trợ local khi có sự cố.

**Trade-off:** Ecosystem managed services hẹp hơn AWS — một số service chưa có (ví dụ: managed message queue, advanced ML services). Documentation tiếng Anh ít hơn AWS. Nhưng với 1 DevOps và 500 users, managed services cơ bản là đủ. Pricing và SLA cần confirm trực tiếp — không ước tính.

**1 DevOps feasibility:** Cao — VKS + vDB giảm phần lớn ops burden. 1 người có thể handle nếu thiết kế automation tốt từ đầu (Terraform, GitOps).

---

### Scenario 2: FPT Cloud

Tương tự VNG Cloud về data residency, nhưng FPT có lợi thế quan hệ enterprise với nhiều tổ chức nhà nước và tài chính VN.

**Phù hợp khi:** Khách hàng B2B của bạn là các tổ chức nhà nước, ngân hàng, hoặc doanh nghiệp đã có quan hệ với FPT — "trusted vendor" effect có thể hỗ trợ deal. Hoặc nếu FPT offer SLA/pricing tốt hơn sau khi so sánh RFQ.

**Trade-off:** Ecosystem tương tự VNG — ít managed services hơn AWS. Cần benchmark thực tế cả hai để so sánh. Không nên chọn chỉ vì brand — cần RFQ cụ thể.

**1 DevOps feasibility:** Tương đương VNG Cloud.

---

### Scenario 3: AWS Singapore + Data Localization Layer

Dữ liệu nhạy cảm mã hóa và lưu tại VNG/FPT Cloud VN (hybrid), workload compute chạy trên AWS Singapore.

**Phù hợp khi:** Team DevOps quen AWS hơn, muốn dùng AWS-native services (EKS, RDS, CloudFront), khách hàng enterprise chấp nhận kiến trúc hybrid. Nhưng điều này đòi hỏi xác minh pháp lý rõ ràng.

**Trade-off:** Phức tạp hơn nhiều — 1 DevOps sẽ gánh nặng hơn khi vận hành 2 cloud. Data residency compliance trong kiến trúc hybrid là vùng xám pháp lý — **bắt buộc xác minh với luật sư trước khi chọn hướng này**. Singapore ≠ lưu trữ trong lãnh thổ VN theo nhiều diễn giải của Nghị định 13/2023.

**1 DevOps feasibility:** Thấp hơn — dual-cloud làm tăng complexity đáng kể.

---

### Scenario 4: Self-host tại Colocation VN

Mua/thuê server, đặt tại data center colocation (VNPT IDC, Viettel IDC, CMC Telecom...).

**Phù hợp khi:** Budget dài hạn ưu tiên TCO thấp, có khả năng mua hardware upfront, team sẽ mở rộng DevOps về sau. Hoặc khách hàng yêu cầu physically isolated infrastructure.

**Trade-off:** CapEx lớn ban đầu (server, networking, licensing). Với **1 DevOps duy nhất**, đây là rủi ro cao nhất — không có managed services, mọi thứ từ OS patching đến storage replication đều tự làm. DR/HA phức tạp. Không phù hợp với constraint hiện tại trừ khi team sắp mở rộng.

**1 DevOps feasibility:** Thấp — không khuyến nghị với constraint 1 DevOps.

## Recommended Approach

**VNG Cloud là điểm khởi đầu tốt nhất** cho constraints hiện tại — data residency VN tường minh, managed services đủ cho 500 users, local support, và 1 DevOps có thể vận hành được nếu dùng VKS + vDB + Infrastructure as Code từ đầu.

**Lý do loại bỏ các option khác:**
- AWS Singapore: data residency là dealbreaker pháp lý nếu Nghị định 13/2023 áp dụng — cần xác minh trước, không assume được.
- Self-host: 1 DevOps không đủ để vận hành an toàn — rủi ro operational quá cao.
- FPT Cloud: không loại — nên request RFQ song song với VNG để so sánh giá và SLA thực tế.

**Bước tiếp theo cụ thể:**
1. Xác minh pháp lý với luật sư CNTT về Nghị định 13/2023 — xác định "data residency" cụ thể là gì với loại data của SaaS B2B này.
2. Gửi RFQ cho VNG Cloud và FPT Cloud với workload estimate (CPU, RAM, storage, bandwidth cho 500 users).
3. Thiết kế IaC (Terraform) từ ngày 1 — đây là điều kiện để 1 DevOps vận hành được lâu dài.
4. Đánh giá lại AWS Singapore sau khi có kết luận pháp lý — nếu hybrid architecture được phép thì đây là option tốt về technical.

Khách hàng enterprise của bạn có yêu cầu specific về cloud provider không (ví dụ: họ có whitelist vendor, hoặc yêu cầu ISO 27001 / SOC 2 từ provider)?

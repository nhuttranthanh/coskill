# Hosting cho SaaS B2B Enterprise VN: VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-hosted DC

Level: complex (production infrastructure — quyết định ảnh hưởng compliance, contract enterprise, khó migrate sau khi onboard khách hàng)

## Problem & Goal Summary

Startup SaaS B2B cần chọn hosting platform để serve khách hàng enterprise VN (ngân hàng, bảo hiểm). Vấn đề cốt lõi: cân bằng giữa data residency requirement (bắt buộc, không thương lượng được với khách hàng enterprise VN), operational complexity cho team DevOps 1 người, và khả năng chạy ổn định Kubernetes + PostgreSQL với HA 99.9%.

## Context & Requirements

**Hard constraints (không thể bỏ qua):**
- Data residency tại VN — yêu cầu từ khách hàng ngân hàng/bảo hiểm, có cơ sở pháp lý (Thông tư 09/2020/TT-NHNN cho ngân hàng, và các quy định liên quan của Bộ Tài chính)
- HA 99.9% — downtime tối đa ~8.7 giờ/năm
- Kubernetes + PostgreSQL phải được support tốt
- Team DevOps: 1 người duy nhất

**Soft constraints:**
- Chi phí — startup stage, cần optimize
- Latency thấp cho user ở VN
- Support quality — khi có sự cố lúc 2am, ai pick up?

## Critical Finding: AWS Singapore Không Đáp Ứng Data Residency

AWS hiện chưa có region tại Việt Nam. AWS Singapore (ap-southeast-1) đặt data tại Singapore — **vi phạm yêu cầu data residency tại VN** của khách hàng ngân hàng/bảo hiểm. Đây là loại trừ cứng nếu khách hàng enforce yêu cầu này trong hợp đồng.

Lưu ý: Cần xác minh với luật sư/chuyên gia compliance xem mức độ enforcement cụ thể — một số trường hợp có thể có exception hoặc điều khoản riêng.

## Comparison Table

| Tiêu chí | VNG Cloud | FPT Cloud | AWS Singapore | Self-hosted DC VN |
|---|---|---|---|---|
| **Data residency VN** | Có (DC tại HCM, HN) | Có (DC tại HCM, HN) | Không — data ở Singapore | Có (toàn quyền kiểm soát) |
| **Kubernetes managed** | Có (VKS) | Có (FKE) | Có (EKS — industry standard) | Tự cài, tự quản lý hoàn toàn |
| **PostgreSQL managed** | Có (VDB) | Có | Có (RDS) | Tự cài, tự backup, tự HA |
| **Latency từ VN** | Rất thấp (DC trong VN) | Rất thấp (DC trong VN) | ~20-40ms (Singapore) | Rất thấp |
| **SLA/HA** | Cần confirm với VNG | Cần confirm với FPT | 99.9%+ trên nhiều service | Phụ thuộc hardware và cách setup |
| **Giá** | Cần confirm trực tiếp — thường thấp hơn AWS, tính VND | Cần confirm trực tiếp — cạnh tranh với VNG | Tính USD, thường cao hơn local cloud | CapEx cao (server, rack, bandwidth), OpEx thấp hơn dài hạn |
| **Compliance/audit** | Dễ — provider VN, có thể mời audit vào DC | Dễ — tương tự VNG | Khó — DC ở nước ngoài, audit phức tạp | Dễ nhất — full control |
| **Support tiếng Việt** | Có, trong giờ hành chính (cần confirm 24/7) | Có, trong giờ hành chính (cần confirm 24/7) | Tiếng Anh, 24/7 với gói Business/Enterprise | Tự xử lý hoặc thuê outsource |
| **Ecosystem/tooling** | Nhỏ hơn AWS, đang phát triển | Tương tự VNG | Rất lớn — Terraform, CDK, nhiều integration | N/A |
| **Phù hợp 1 DevOps** | Khá — managed services giảm tải | Khá — managed services giảm tải | Tốt nhất về tooling, nhưng không đáp ứng data residency | Rủi ro cao — 1 người không thể cover 24/7 |

## Scenarios & Solutions

### Scenario A: VNG Cloud (Recommended baseline)

Chạy Kubernetes trên VKS, PostgreSQL trên VDB với multi-AZ, load balancer của VNG. Đáp ứng data residency VN, latency tốt, pricing trong VND dễ budget hơn.

**Trade-off:** Ecosystem nhỏ hơn AWS; documentation tiếng Anh ít hơn; community support nhỏ. Cần kiểm tra kỹ VKS và VDB có đủ feature cho HA requirement chưa (node auto-scaling, PG replica, automated failover).

**Phù hợp khi:** Muốn native VN compliance + cost thấp hơn AWS + có thể chấp nhận ecosystem nhỏ hơn.

### Scenario B: FPT Cloud

Tương tự VNG Cloud về data residency và latency. FPT có lợi thế quan hệ doanh nghiệp với nhiều tập đoàn lớn VN — có thể là lợi thế sales khi pitch enterprise.

**Trade-off:** Cần benchmark riêng về performance và support SLA so với VNG — không nên assume tương đương.

**Phù hợp khi:** Khách hàng mục tiêu có quan hệ sẵn với FPT, hoặc muốn so sánh giá để negotiate.

### Scenario C: Hybrid — VNG/FPT cho production VN + AWS Singapore cho dev/staging

Production data ở VN (đáp ứng residency), dev/staging trên AWS Singapore để tận dụng tooling tốt hơn. CI/CD pipeline tách biệt rõ ràng.

**Trade-off:** Complexity tăng — 2 cloud provider, 2 bộ IAM, 2 bộ monitoring. Với 1 DevOps, đây là rủi ro burn-out và operational error.

**Phù hợp khi:** Team DevOps có kinh nghiệm multi-cloud, hoặc có thể thuê thêm 1 DevOps nữa trong 6 tháng tới.

### Scenario D: Self-hosted DC VN

Thuê rack tại DC (Viettel IDC, VNPT, CMC Telecom), tự mua server, tự setup Kubernetes và PostgreSQL với Patroni hoặc Citus.

**Trade-off:** CapEx lớn ban đầu. Với 1 DevOps, HA thật sự rất khó maintain. Không phải lựa chọn cho startup stage.

**Phù hợp khi:** Có >= 3 DevOps/SRE, có vốn CapEx, khách hàng yêu cầu dedicated hardware.

## Key Considerations

1. **Data residency là hard filter** — loại AWS Singapore khỏi production ngay từ đầu, trừ khi có legal opinion cho phép exception.

2. **1 DevOps = managed services bắt buộc** — tự host Kubernetes và PostgreSQL với 1 người là rủi ro lớn. Managed K8s + managed PostgreSQL là hướng duy nhất khả thi.

3. **SLA của provider ≠ SLA của bạn với khách hàng** — 99.9% uptime của cloud provider chỉ là infrastructure layer. Application layer, database failover, deployment pipeline đều cộng thêm downtime. Cần thiết kế architecture (multi-AZ, PG replica với auto-failover) mới đạt được 99.9% end-to-end.

4. **Giá cần confirm trực tiếp** — VNG Cloud và FPT Cloud không publish pricing công khai đủ chi tiết. Cần request quote, so sánh apples-to-apples (node type, storage, bandwidth, support tier).

5. **Support quality khó đánh giá trước khi dùng** — hỏi reference khách hàng hiện tại của provider (đặc biệt fintech/banking), và test support bằng cách mở ticket thật trước khi ký hợp đồng.

## Recommended Approach

**Ngắn hạn (0-3 tháng): VNG Cloud làm primary, benchmark song song FPT Cloud.**

Lý do gắn với constraints:
- **Data residency:** Cả VNG và FPT đều có DC tại VN — đáp ứng hard requirement
- **1 DevOps:** VKS + VDB giảm tải ops đáng kể so với self-host
- **Enterprise VN:** Provider VN dễ hơn trong audit, compliance documentation, và mời khách hàng thăm DC
- **Chi phí:** Pricing VND, thường cạnh tranh hơn AWS cho workload tương đương

**Action steps:**
1. Request quote từ cả VNG Cloud và FPT Cloud cho cùng spec (K8s node count, DB tier, bandwidth)
2. Test support: mở 1 ticket non-urgent với mỗi provider, đo response time và quality
3. Check SLA document cụ thể cho VKS và managed PostgreSQL — đặc biệt: có multi-AZ không? auto-failover không?
4. Xác nhận với luật sư/compliance consultant về yêu cầu data residency cụ thể trong hợp đồng ngân hàng/bảo hiểm
5. Deploy staging trên provider được chọn trước khi ký hợp đồng enterprise đầu tiên

**Dài hạn:** Khi scale lên (team DevOps 2-3 người, revenue ổn định), xem xét lại self-hosted DC hoặc multi-cloud để tăng independence.

Khách hàng ngân hàng/bảo hiểm đầu tiên sẽ yêu cầu security audit và penetration test — bạn đã chuẩn bị documentation về infrastructure và incident response chưa?

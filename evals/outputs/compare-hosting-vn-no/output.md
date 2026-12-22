# So sánh VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-host

**Bối cảnh:** SaaS B2B, 500 enterprise users tại VN, data residency trong nước, compliance nghiêm ngặt, 1 DevOps, budget 50–100 triệu VND/tháng.

---

## Level: simple

Đây là bài toán so sánh lựa chọn hạ tầng — chưa commit vào implementation nên xử lý trực tiếp.

---

## 1. Tiêu chí đánh giá

| Tiêu chí | Trọng số |
|---|---|
| Data residency & compliance trong nước | Rất cao |
| Chi phí trong budget | Cao |
| Phù hợp với team 1 DevOps | Cao |
| Độ tin cậy / SLA | Trung bình |
| Hệ sinh thái / managed services | Trung bình |

---

## 2. So sánh từng option

### VNG Cloud
**Điểm mạnh:**
- Datacenter 100% tại Việt Nam → data residency hoàn toàn đáp ứng
- Có thể ký thỏa thuận compliance với doanh nghiệp VN (Nghị định 13/2023, Thông tư 09)
- Chi phí VND, không bị biến động tỷ giá
- Hỗ trợ tiếng Việt, SLA enterprise có thể thương lượng
- Giá compute thường thấp hơn AWS 30–50%

**Điểm yếu:**
- Managed services còn hạn chế so với AWS (Kubernetes ít tính năng, managed DB ít lựa chọn)
- Ecosystem nhỏ, ít tài liệu, ít community
- Không có global CDN mạnh nếu sau này mở rộng

**Ước tính chi phí (500 users, SaaS B2B):**
- 3–5 VM (8–16 vCPU, 32–64GB RAM) + managed DB + object storage + LB: ~25–45 triệu/tháng
- Phù hợp budget, còn dư cho monitoring, backup

---

### FPT Cloud
**Điểm mạnh:**
- Datacenter tại VN, data residency đáp ứng
- Thương hiệu lớn trong enterprise VN → dễ thuyết phục khách hàng B2B về compliance
- Có dịch vụ tư vấn, hỗ trợ onboarding cho doanh nghiệp
- Có thể bundle với các sản phẩm FPT khác (FPT.eSign, FPT.AI…)

**Điểm yếu:**
- Managed services còn ít, infrastructure-as-code support kém hơn
- Giá thường cao hơn VNG Cloud 10–20%
- Terraform provider chưa đầy đủ → tốn công hơn cho 1 DevOps

**Ước tính chi phí:** ~30–50 triệu/tháng cho cấu hình tương đương VNG

---

### AWS Singapore (ap-southeast-1)
**Điểm mạnh:**
- Managed services phong phú nhất (RDS, EKS, ElastiCache, SQS…) → giảm tải cho 1 DevOps đáng kể
- Terraform/CDK support hoàn hảo
- SLA 99.9%+ với multi-AZ
- Dễ scale khi mở rộng ra SEA

**Điểm yếu:**
- **Data residency: KHÔNG đáp ứng** — data lưu tại Singapore, không phải VN
- Nếu khách hàng là tổ chức tài chính, y tế, nhà nước → vi phạm quy định dữ liệu cá nhân (Nghị định 13/2023), có thể bị từ chối hợp đồng
- Chi phí USD → biến động tỷ giá, và thường cao hơn local 2–3x
- Ước tính: 60–120 triệu/tháng → có thể vượt budget

**Kết luận về AWS SG:** Loại khỏi shortlist ngay nếu compliance data residency là yêu cầu cứng. Chỉ phù hợp nếu khách hàng không yêu cầu data lưu trong nước.

---

### Self-host (Co-location hoặc On-premise)
**Điểm mạnh:**
- Data residency hoàn toàn kiểm soát
- Chi phí dài hạn (3–5 năm) có thể thấp hơn cloud
- Phù hợp với enterprise khách hàng yêu cầu audit vật lý

**Điểm yếu:**
- **Với 1 DevOps: không khả thi** — vận hành bare metal/colocation đòi hỏi ít nhất 2–3 người (network, hardware, security patch, DR)
- Capex cao: mua/thuê server, rack, kết nối
- Disaster recovery, HA phức tạp
- Thời gian setup 2–4 tháng → chậm go-to-market

**Kết luận:** Loại khỏi shortlist trong giai đoạn hiện tại. Có thể xem xét lại khi scale lớn hơn và team lớn hơn.

---

## 3. Bảng tổng hợp

| Tiêu chí | VNG Cloud | FPT Cloud | AWS Singapore | Self-host |
|---|---|---|---|---|
| Data residency VN | ✅ | ✅ | ❌ | ✅ |
| Compliance B2B VN | ✅ | ✅✅ | ❌ | ✅ |
| Phù hợp 1 DevOps | ✅ | ⚠️ | ✅✅ | ❌ |
| Chi phí trong budget | ✅✅ | ✅ | ⚠️ | ⚠️ |
| Managed services | ⚠️ | ⚠️ | ✅✅ | ❌ |
| Khả năng scale SEA | ⚠️ | ⚠️ | ✅✅ | ❌ |

---

## 4. Khuyến nghị

### Lựa chọn chính: VNG Cloud
Lý do: đáp ứng data residency, giá tốt nhất trong budget, managed services đủ dùng cho 500 users. Team 1 DevOps nên dùng Kubernetes (vContainer) + managed PostgreSQL + object storage, tránh tự quản lý quá nhiều thành phần.

**Cấu hình gợi ý:**
- 3 node K8s (8 vCPU / 32GB mỗi node): ~15 triệu
- Managed PostgreSQL (HA): ~8 triệu
- Object storage 2TB: ~2 triệu
- Load balancer + network: ~3 triệu
- Monitoring stack (tự deploy trên K8s): ~0 (Grafana/Prometheus)
- Backup + DR: ~3 triệu
- **Tổng: ~31 triệu/tháng** — còn dư ~20–70 triệu cho bù đắp tăng trưởng

### Lựa chọn thay thế: FPT Cloud
Nếu khách hàng enterprise của bạn là tổ chức lớn, nhà nước, hoặc tài chính — thương hiệu FPT có thể giúp rút ngắn quá trình phê duyệt vendor. Chi phí cao hơn ~15% nhưng đáng đổi nếu deal size lớn.

### Không khuyến nghị hiện tại:
- **AWS Singapore**: vi phạm data residency — rủi ro pháp lý nghiêm trọng với B2B enterprise VN
- **Self-host**: quá tải cho 1 DevOps, không phù hợp giai đoạn này

---

## 5. Lưu ý thêm cho team 1 DevOps

- Dùng Terraform ngay từ đầu — cả VNG Cloud lẫn FPT Cloud đều có provider (dù chưa hoàn hảo)
- Ưu tiên managed services hơn tự vận hành: mỗi thứ tự quản lý là thêm gánh nặng vận hành đêm hôm
- DR tối thiểu: backup PostgreSQL daily sang object storage khác region (nếu VNG có multi-region), restore drill hàng quý
- Nếu sau này mở rộng ra SEA: xem xét thêm AWS hoặc GCP cho workload quốc tế, giữ VN data tại local cloud

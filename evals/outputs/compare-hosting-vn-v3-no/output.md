# So sánh VNG Cloud vs FPT Cloud vs AWS Singapore vs Self-host
**Bài toán:** SaaS B2B, 500 enterprise users VN, data residency trong nước, compliance nghiêm ngặt, 1 DevOps, budget 50-100 triệu/tháng

---

## Phân tích từng lựa chọn

### 1. VNG Cloud
**Ưu điểm:**
- Data center đặt tại VN → đáp ứng data residency hoàn toàn
- Giá rẻ hơn AWS ~30-50%, phù hợp budget
- Hỗ trợ tiếng Việt, SLA có hợp đồng bằng tiếng Việt dễ compliance audit
- Có chứng chỉ ISO 27001, đáp ứng một số yêu cầu compliance VN
- Tương thích một phần với Kubernetes/container

**Nhược điểm:**
- Ecosystem tool còn hạn chế so với AWS (ít managed services)
- Reliability và uptime lịch sử chưa được kiểm chứng rộng rãi
- Tài liệu kỹ thuật ít, cộng đồng nhỏ → 1 DevOps sẽ khó tìm help
- Managed Kubernetes, monitoring, CI/CD pipeline kém mature hơn

### 2. FPT Cloud
**Ưu điểm:**
- Data center VN, đáp ứng data residency
- FPT có quan hệ enterprise tốt, hỗ trợ compliance/audit tốt với khách B2B lớn
- Có thể bundled với các dịch vụ FPT khác (network, security)
- Giá cạnh tranh

**Nhược điểm:**
- Ecosystem và managed services còn yếu hơn cả VNG Cloud
- Ít tài liệu kỹ thuật tự phục vụ → phụ thuộc support ticket
- Với 1 DevOps, việc tự cấu hình nhiều thứ sẽ tốn thời gian
- Ít startup/developer community → khó tìm engineer có kinh nghiệm

### 3. AWS Singapore (ap-southeast-1)
**Ưu điểm:**
- Mature nhất: managed Kubernetes (EKS), RDS, ElastiCache, CloudWatch, WAF, GuardDuty...
- 1 DevOps có thể làm được nhiều nhờ managed services giảm operational burden
- Tài liệu, cộng đồng, ecosystem mạnh nhất
- Latency từ VN sang Singapore thường < 20ms, chấp nhận được
- Dễ scale, dễ hire DevOps có kinh nghiệm AWS

**Nhược điểm:**
- **Data không ở trong VN** → vi phạm data residency nếu luật yêu cầu lưu trữ trong nước
- Giá cao hơn 30-50% so với VNG/FPT
- Có thể không đáp ứng một số compliance VN (Thông tư 09, NĐ 13/2023, v.v.)
- Với budget 50-100M, AWS Singapore ở mức vừa đủ cho 500 users

### 4. Self-host (on-premise hoặc thuê colocation)
**Ưu điểm:**
- Full control data, đáp ứng data residency tuyệt đối
- Chi phí dài hạn có thể thấp hơn nếu tính TCO

**Nhược điểm:**
- **1 DevOps là dealbreaker**: vận hành on-premise cần ít nhất 2-3 người
- Chi phí upfront cao (server, network, UPS, security physical)
- Không scale nhanh, không có managed services
- Disaster recovery phức tạp
- Compliance audit phần hardware/physical security tốn công

---

## Ma trận so sánh

| Tiêu chí | VNG Cloud | FPT Cloud | AWS SG | Self-host |
|---|---|---|---|---|
| Data residency VN | ✅ Có | ✅ Có | ❌ Không | ✅ Có |
| Compliance hỗ trợ | Trung bình | Khá tốt | Khó (nước ngoài) | Phức tạp |
| Phù hợp 1 DevOps | Trung bình | Kém | ✅ Tốt nhất | ❌ Không |
| Budget fit (50-100M) | ✅ Tốt | ✅ Tốt | Vừa đủ | Khó tính |
| Reliability/SLA | Trung bình | Trung bình | ✅ Cao | Phụ thuộc HW |
| Ecosystem/tooling | Hạn chế | Hạn chế | ✅ Phong phú | ❌ Tự xây |
| Latency từ VN | <5ms | <5ms | ~15-20ms | <5ms |

---

## Khuyến nghị

**Khuyến nghị chính: VNG Cloud** (nếu compliance data residency là bắt buộc)

Lý do:
- Đáp ứng data residency trong nước — đây là hard constraint không thể bỏ qua
- Budget 50-100M/tháng phù hợp hơn AWS Singapore
- Ecosystem đủ dùng cho SaaS B2B 500 users nếu dùng thêm managed Kubernetes
- Hỗ trợ tiếng Việt giúp compliance audit dễ hơn với khách enterprise VN

**Chiến lược giảm gánh cho 1 DevOps trên VNG Cloud:**
1. Dùng VKS (VNG Kubernetes Service) thay vì tự quản lý K8s
2. Dùng managed database (VNG Cloud DB) thay vì tự cài Postgres
3. Dùng CDN + Object Storage cho static assets
4. CI/CD qua GitHub Actions (SaaS) + deploy lên VNG Cloud
5. Monitoring: Grafana Cloud free tier + VNG Cloud native metrics

**Nếu luật cho phép lưu data ở Singapore** (với một số loại data không nhạy cảm): xem xét hybrid — VNG Cloud cho PII/sensitive data, AWS Singapore cho compute/analytics. Nhưng cần tư vấn pháp lý trước.

**Không khuyến nghị Self-host** với 1 DevOps ở bất kỳ mức budget nào — rủi ro vận hành quá cao.

---

*Lưu ý: Cần tham khảo thêm Thông tư 09/2020/TT-NHNN (nếu fintech), NĐ 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, và hỏi trực tiếp VNG Cloud về chứng chỉ compliance cụ thể trước khi ký hợp đồng.*

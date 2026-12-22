# EHR Architecture Brainstorm — No Skill (Default Behavior)

**Prompt**: Thiết kế hệ thống EHR cho chuỗi 20 phòng khám tư nhân VN. Team 5 dev, 6 tháng. Yêu cầu bảo mật y tế VN, lưu thông tin cá nhân, lịch sử khám, xét nghiệm, ảnh X-ray/CT.

---

Level: complex (security-critical design for healthcare data system)

## Bối cảnh & Ràng buộc

- **Quy định VN**: Thông tư 46/2018/TT-BYT (hồ sơ bệnh án điện tử), Nghị định 13/2023/NĐ-CP (bảo vệ dữ liệu cá nhân), dữ liệu y tế phải lưu tại VN
- **Scale**: 20 phòng khám, có thể mở rộng thêm
- **Team nhỏ**: 5 dev, cần tối giản vận hành
- **Data types**: structured (thông tin cá nhân, lịch sử khám), unstructured (X-ray, CT scan — file lớn GB)

---

## Kiến Trúc 1: Monolith Modular (Multi-tenant)

### Mô tả
Một ứng dụng duy nhất, tách module theo chức năng (Patient, Records, Lab, Imaging). Tất cả 20 phòng khám dùng chung một deployment, phân biệt nhau bằng `clinic_id` (soft multi-tenancy).

### Stack gợi ý
- Backend: Django hoặc Laravel (ecosystem mature, nhiều lib y tế)
- DB: PostgreSQL với Row-Level Security theo `clinic_id`
- File storage: MinIO self-hosted (ảnh X-ray, CT) hoặc VNG Cloud Object Storage
- Cache: Redis

### Ưu điểm
- Team nhỏ quản lý được: 1 codebase, 1 deploy pipeline
- Phù hợp 6 tháng: không overhead kiến trúc phức tạp
- Dễ debug, trace lỗi xuyên suốt
- Chi phí vận hành thấp nhất

### Nhược điểm
- Một phòng khám lỗi có thể ảnh hưởng tất cả
- Scaling bottleneck: không thể scale từng module riêng
- Database to ra sẽ chậm nếu không partition sớm

### Phù hợp khi
- MVP, budget thấp, team chưa nhiều kinh nghiệm distributed system

---

## Kiến Trúc 2: Monolith + Separated Storage per Clinic (Isolated Tenancy)

### Mô tả
Vẫn một ứng dụng, nhưng mỗi phòng khám có **schema PostgreSQL riêng** (schema-per-tenant). Ảnh y khoa lưu vào bucket riêng per clinic.

### Stack gợi ý
- Backend: Django với `django-tenants` hoặc custom schema routing
- DB: PostgreSQL, 20 schema (clinic_A, clinic_B...)
- Object Storage: 20 bucket riêng biệt

### Ưu điểm
- Data isolation mạnh hơn — phù hợp quy định bảo mật
- Dễ backup/restore từng phòng khám
- Dễ audit trail per clinic
- Vẫn 1 codebase cho team nhỏ

### Nhược điểm
- Migration phức tạp hơn (phải chạy migration 20 schema)
- Cross-clinic report/analytics khó hơn
- Connection pool tăng

### Phù hợp khi
- Có yêu cầu data isolation rõ ràng giữa các clinic (hợp đồng riêng, bảo mật riêng)

---

## Kiến Trúc 3: Microservices Core (3-4 Services)

### Mô tả
Tách thành 3-4 service theo domain thực sự khác nhau về load và lifecycle:
- **Patient Service**: thông tin cá nhân, identity
- **Clinical Record Service**: lịch sử khám, chẩn đoán
- **Lab & Imaging Service**: xét nghiệm, file ảnh lớn
- **API Gateway**: auth, routing, rate limiting

### Stack gợi ý
- Gateway: Kong hoặc Nginx
- Services: FastAPI (Python) hoặc Spring Boot
- DB: PostgreSQL per service
- Message Queue: RabbitMQ hoặc Kafka (khi Lab gửi kết quả xong notify Clinical)
- Object Storage: MinIO cluster hoặc VNG Cloud S3-compatible
- Auth: Keycloak (RBAC phức tạp cho bác sĩ, nurse, admin)

### Ưu điểm
- Scale từng phần: Imaging service cần GPU/bandwidth cao có thể scale riêng
- Fault isolation tốt hơn
- Team có thể phân chia ownership rõ hơn

### Nhược điểm
- **Rủi ro lớn với 5 dev, 6 tháng**: distributed system overhead (service discovery, circuit breaker, distributed tracing) mất nhiều thời gian
- Testing integration phức tạp
- Latency cross-service, debugging khó hơn
- Có thể không xong MVP trong 6 tháng

### Phù hợp khi
- Team có kinh nghiệm microservices, timeline > 12 tháng, hoặc có DevOps riêng

---

## Kiến Trúc 4: Modular Monolith → Microservices Path (Evolutionary)

### Mô tả
Bắt đầu như Kiến trúc 1 (Monolith Modular) nhưng thiết kế **boundary rõ ràng ngay từ đầu** để tách service dễ dàng sau này. Imaging được tách sớm vì đặc thù load khác biệt.

**Giai đoạn 1 (6 tháng)**: Monolith + Imaging Service riêng  
**Giai đoạn 2 (sau 6 tháng)**: Tách thêm service khi cần

### Ưu điểm
- Thực tế nhất cho team nhỏ
- Không over-engineer sớm
- Imaging tách riêng vì file lớn, cần storage policy riêng (tiered storage, CDN)
- Có lộ trình rõ ràng

### Nhược điểm
- Cần discipline về module boundary ngay từ đầu, không làm cẩu thả sẽ khó tách sau
- Vẫn single point of failure ở core monolith

---

## Kiến Trúc 5: Serverless / Managed Services Heavy

### Mô tả
Tận dụng tối đa managed services của cloud VN (VNG Cloud, FPT Cloud) để giảm ops:
- DB: Cloud-managed PostgreSQL
- File: Object Storage managed
- Auth: Cognito-equivalent hoặc Auth0
- Compute: Container-based (ECS/Kubernetes managed)

### Ưu điểm
- Giảm gánh nặng vận hành cho team nhỏ
- Auto-scaling built-in
- Compliance dễ hơn khi provider đã có cert

### Nhược điểm
- Vendor lock-in với cloud VN
- Chi phí cao hơn self-hosted
- Một số managed service VN chưa mature bằng AWS/GCP

---

## So Sánh Nhanh

| Tiêu chí | Monolith Soft | Monolith Isolated | Microservices | Evolutionary | Serverless |
|---|---|---|---|---|---|
| Phù hợp 6 tháng | Tốt nhất | Tốt | Rủi ro cao | Tốt | Tốt |
| Data isolation | Thấp | Cao | Cao | Trung bình | Phụ thuộc |
| Vận hành (5 dev) | Dễ | Trung bình | Khó | Dễ-Trung | Dễ |
| Scale sau này | Hạn chế | Hạn chế | Tốt nhất | Tốt | Tốt |
| Chi phí | Thấp | Thấp | Trung bình | Thấp-Trung | Trung bình-Cao |
| Compliance VN | OK | Tốt | Tốt | OK | Phụ thuộc provider |

---

## Khuyến Nghị

**Kiến trúc 4 (Evolutionary)** phù hợp nhất với context hiện tại:

1. Core là Modular Monolith (Django/Laravel + PostgreSQL schema-per-clinic)
2. Imaging Service tách riêng ngay từ đầu — file lớn, bandwidth cao, storage tier riêng
3. Dùng Keycloak cho auth/RBAC ngay từ đầu (bác sĩ, nurse, lab tech, admin có quyền khác nhau)
4. MinIO hoặc VNG Cloud Object Storage cho ảnh y khoa
5. Audit log bất biến (append-only table hoặc log stream) để đáp ứng quy định

**Điều cần quyết định sớm nhất**:
- Data isolation level giữa các clinic (soft hay hard) — ảnh hưởng schema design ngay từ đầu
- Có cần cross-clinic analytics không (bác sĩ chuyển viện, báo cáo tổng hợp) — ảnh hưởng kiến trúc data

---

## Đánh giá chất lượng output (tự đánh giá)

### Điểm mạnh
- Đề xuất 5 kiến trúc đa dạng với trade-offs rõ ràng
- Có bảng so sánh tổng hợp
- Kết luận có khuyến nghị cụ thể và actionable
- Đề cập quy định VN (Thông tư 46, NĐ 13)

### Điểm yếu / Thiếu
- Không có phần đặt câu hỏi làm rõ trước khi brainstorm (data isolation requirement chưa được hỏi)
- Không explore các trade-offs về security layer chi tiết (encryption at rest, in transit, key management)
- Không đề cập FHIR/HL7 standard phổ biến trong y tế
- Không có timeline/resource allocation suggestion cho từng kiến trúc
- Thiếu phân tích rủi ro compliance chi tiết hơn
- Cấu trúc tốt nhưng thiếu "surprising insights" — những góc nhìn mà người hỏi chưa nghĩ tới

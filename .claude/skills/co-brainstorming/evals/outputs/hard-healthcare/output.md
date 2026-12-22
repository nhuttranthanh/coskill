Level: simple — "brainstorm kiến trúc" là khám phá options, chưa commit. Áp dụng nguyên tắc: không đoán quy định pháp lý/compliance, gắn mọi recommendation với ràng buộc 5 dev / 6 tháng / 20 phòng khám.

# Kiến trúc EHR cho chuỗi 20 phòng khám tư nhân VN

## Scenarios

### Scenario 1: Monolith multi-tenant trên managed cloud VN

Một ứng dụng duy nhất (Laravel/Django/NestJS), database PostgreSQL phân tách theo `clinic_id`, deploy trên VPS hoặc cloud provider có data center tại VN (VNG Cloud, FPT Cloud). Lưu ảnh DICOM/X-ray trên object storage (S3-compatible). Mỗi phòng khám là một tenant trong cùng codebase.

**Phù hợp khi**: cần ship nhanh, team chưa có kinh nghiệm microservice, 20 phòng khám chưa cần isolation data tuyệt đối giữa các chi nhánh.

**Ưu**: 5 dev có thể build và maintain trong 6 tháng. Deploy đơn giản. Dễ debug.

**Nhược**: Nếu một tenant bị incident (data leak, outage) ảnh hưởng tất cả. Khó scale riêng từng phòng khám khi load chênh lệch lớn. Schema migration phức tạp hơn khi tenant lớn dần.

**Lưu ý compliance**: Data lưu tại VN — cần xác minh với luật sư/chuyên gia pháp lý y tế về yêu cầu data residency và lưu trữ hồ sơ theo Thông tư 46/2018/TT-BYT và Nghị định 13/2023/NĐ-CP. Không nên tự diễn giải.

---

### Scenario 2: Multi-tenant với database isolation theo schema

Vẫn là một ứng dụng, nhưng mỗi phòng khám có PostgreSQL schema riêng (hoặc database riêng). Router middleware điều hướng request đến schema đúng. Thường dùng pattern với Prisma multi-tenancy hoặc Django `django-tenants`.

**Phù hợp khi**: cần isolation data mạnh hơn giữa các phòng khám (ví dụ: franchise model, mỗi phòng khám là pháp nhân độc lập), nhưng vẫn muốn một codebase duy nhất.

**Ưu**: Data của từng clinic tách biệt vật lý. Dễ export/migrate data một clinic. Giảm rủi ro cross-tenant data leak.

**Nhược**: Migration schema cho 20 tenant mỗi lần deploy phức tạp hơn Scenario 1. Connection pool cần quản lý cẩn thận (20 schema × connections = nhiều hơn). 5 dev cần thời gian setup đúng pattern.

---

### Scenario 3: Hub-and-spoke — API trung tâm + local cache tại mỗi phòng khám

Central API server lưu master data. Mỗi phòng khám có local instance nhẹ (SQLite hoặc Postgres nhỏ) sync định kỳ với hub. Khi mất mạng, phòng khám vẫn hoạt động với data local; khi có mạng thì sync lên.

**Phù hợp khi**: các phòng khám ở vùng có internet không ổn định, hoặc yêu cầu offline-first. Phù hợp với phòng khám vùng sâu/vùng xa.

**Ưu**: Resilient với connectivity issues. Latency thấp cho clinic operations.

**Nhược**: Conflict resolution khi sync là bài toán khó — cần thiết kế cẩn thận (last-write-wins vs. merge strategy). Team 5 người trong 6 tháng sẽ chật vật với distributed sync logic. Đây là kiến trúc phức tạp nhất trong 4 options.

---

### Scenario 4: BaaS/Low-code core + custom layer cho nghiệp vụ đặc thù

Dùng platform như Supabase (self-hosted), Hasura, hoặc Firebase (nếu chấp nhận data ra nước ngoài — cần xác minh pháp lý) làm lớp data/auth. Team tập trung viết business logic và UI. DICOM viewer dùng solution có sẵn (OHIF Viewer, open-source).

**Phù hợp khi**: team muốn tiết kiệm thời gian infra/auth/CRUD, tập trung vào UX và nghiệp vụ y tế. Supabase self-hosted có thể deploy tại VN để giải quyết data residency.

**Ưu**: Rút ngắn đáng kể thời gian build lớp data/auth. OHIF Viewer là DICOM viewer open-source trưởng thành, tránh tự build viewer từ đầu.

**Nhược**: Phụ thuộc vào platform bên thứ ba — cần đánh giá kỹ về vendor lock-in, support, và tính tương thích với compliance y tế VN. Firebase lưu data tại Google data center nước ngoài — **không dùng nếu quy định yêu cầu data residency tại VN** (cần xác minh).

## Recommended Approach

**Khuyến nghị: Scenario 2 (schema isolation)** — cân bằng giữa tốc độ build và data isolation cần thiết cho môi trường y tế.

Lý do gắn với constraints:
- **5 dev, 6 tháng**: Một codebase duy nhất giúp team phối hợp không bị phân tán. Schema isolation thêm complexity nhưng vẫn trong tầm kiểm soát của team nhỏ nếu dùng thư viện có sẵn (`django-tenants`, Prisma multi-tenancy).
- **20 phòng khám**: Schema isolation đảm bảo mỗi clinic có ranh giới data rõ ràng — quan trọng khi mở rộng và khi cần audit/export data của từng clinic.
- **Hình ảnh y khoa**: Dùng OHIF Viewer (open-source, production-ready) + object storage tại VN thay vì tự build DICOM viewer. Tiết kiệm hàng tháng dev time.
- **Compliance**: Lưu toàn bộ data tại cloud provider có data center VN (VNG Cloud hoặc FPT Cloud). Các yêu cầu cụ thể về lưu trữ hồ sơ bệnh nhân, thời hạn lưu trữ, audit log, mã hóa — **cần xác minh với luật sư/chuyên gia pháp lý y tế trước khi thiết kế schema**, không nên tự diễn giải Thông tư 46 hay Nghị định 13.

**Bắt đầu với**: Setup Supabase self-hosted (Postgres + Auth + Storage) trên VNG Cloud, implement schema-per-tenant routing, tích hợp OHIF Viewer cho DICOM. 3 tháng đầu focus MVP cho 1 phòng khám, 3 tháng sau rollout 20 clinics.

Câu hỏi quan trọng nhất trước khi chốt kiến trúc: 20 phòng khám là độc lập về pháp lý (mỗi phòng có pháp nhân riêng) hay cùng một công ty — vì điều này ảnh hưởng trực tiếp đến mức độ isolation data cần thiết và cách thiết kế audit trail?

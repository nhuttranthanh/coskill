# So sánh Cloud Hosting cho SaaS B2B 500 Enterprise Users tại VN

Level: simple — so sánh để khám phá, chưa commit vào lựa chọn nào.

## Bảng so sánh theo constraints

| Tiêu chí | VNG Cloud | FPT Cloud | AWS Singapore | Self-host |
|---|---|---|---|---|
| **Data residency trong VN** | Có (DC tại HCM/HN) | Có (DC tại HCM/HN) | **Không** (SG) | Có (nếu thuê colocation VN) |
| **Phù hợp compliance VN** | Nhiều khả năng cao | Nhiều khả năng cao | Khó — dữ liệu rời lãnh thổ | Phụ thuộc setup |
| **Budget fit 50-100tr/tháng** | Cần confirm với VNG | Cần confirm với FPT | Cần confirm — SG pricing thường cao hơn domestic | Capex cao, Opex thấp hơn |
| **Managed services** | Trung bình — ít hơn AWS | Trung bình | Rất nhiều (RDS, EKS, etc.) | Không — tự quản lý tất cả |
| **Gánh nặng 1 DevOps** | Vừa phải | Vừa phải | Vừa phải (managed services giảm tải) | **Nặng nhất** |
| **Vendor lock-in** | Trung bình | Trung bình | Cao | Thấp |
| **SLA / uptime cam kết** | Cần confirm SLA với VNG | Cần confirm SLA với FPT | 99.9%+ có cam kết rõ | Phụ thuộc colocation provider |
| **Hỗ trợ tiếng Việt** | Tốt | Tốt | Hạn chế | N/A |

> **Lưu ý quan trọng về AWS Singapore:** Nếu compliance yêu cầu data phải ở lãnh thổ VN (Nghị định 13/2023, Luật An ninh mạng 2018), AWS Singapore không đáp ứng được — cần xác minh với luật sư/chuyên gia compliance trước khi loại trừ hoặc giữ lại option này.

---

## Scenarios

### Scenario A: VNG Cloud — Domestic cloud, compliance-first
VNG Cloud có hạ tầng DC tại VN, phù hợp data residency. Ecosystem đang phát triển, managed services ít hơn AWS nhưng đủ cho workload B2B SaaS. 1 DevOps sẽ cần tự quản lý nhiều thứ hơn so với AWS.

**Trade-off:** Ít managed services hơn → DevOps load cao hơn. Documentation và community nhỏ hơn → troubleshooting khó hơn.

**Phù hợp khi:** Compliance là điều kiện cứng không thể thỏa hiệp, budget nhạy cảm, và team chấp nhận ít automation hơn.

---

### Scenario B: FPT Cloud — Domestic cloud với enterprise focus
FPT Cloud định vị mạnh vào enterprise và government, có kinh nghiệm với compliance VN. Thường có dedicated account manager và support tiếng Việt tốt — quan trọng khi team chỉ có 1 DevOps.

**Trade-off:** Ecosystem cũng nhỏ hơn AWS. Pricing và SLA cần đàm phán trực tiếp — không có rack rate công khai minh bạch như AWS.

**Phù hợp khi:** Muốn vendor có kinh nghiệm enterprise VN, cần negotiation linh hoạt, và support tại chỗ có giá trị.

---

### Scenario C: Hybrid — VNG/FPT cho data layer + AWS Singapore cho compute
Data nhạy cảm (database, file storage) để ở VNG hoặc FPT trong nước. Application layer, CDN, và non-sensitive workload chạy trên AWS Singapore để tận dụng managed services.

**Trade-off:** Architecture phức tạp hơn nhiều — 2 cloud provider, cross-border latency cho data sync, và 1 DevOps sẽ phải manage 2 platform. Compliance của hybrid setup cần xác minh cẩn thận — dữ liệu có "di chuyển" qua SG không?

**Phù hợp khi:** Muốn tận dụng AWS ecosystem nhưng bị ràng buộc data residency — và team đủ năng lực quản lý hybrid.

---

### Scenario D: Self-host tại Colocation VN
Thuê rack tại VNPT IDC, Viettel IDC, hoặc CMC Telecom. Toàn quyền kiểm soát hardware và data. Capex cao (mua server), nhưng Opex thấp hơn về lâu dài.

**Trade-off:** 1 DevOps quản lý hardware, OS, network, security, DR — đây là gánh nặng rất lớn. Scaling chậm (phải mua thêm server). Không có managed services.

**Phù hợp khi:** Budget dài hạn ưu tiên Opex thấp, compliance yêu cầu physical control, và có kế hoạch tăng team DevOps.

---

## Recommended Approach

**VNG Cloud hoặc FPT Cloud** là điểm xuất phát phù hợp nhất với constraint đã nêu.

Lý do gắn với constraints:
- **Data residency**: cả hai đều có DC tại VN — đáp ứng điều kiện cứng
- **1 DevOps**: managed services của domestic cloud vừa đủ, không overload như self-host
- **Compliance**: cả hai có kinh nghiệm với enterprise VN — nhưng cần confirm với bên pháp lý về chứng nhận cụ thể
- **Budget 50-100tr**: cần RFQ trực tiếp với cả hai để so sánh — không có rack rate công khai đáng tin cậy

**Giữa VNG vs FPT:** nếu workload thiên về tech/startup → VNG Cloud thường linh hoạt hơn về self-service. Nếu thiên về enterprise contracts và cần SLA cam kết rõ ràng → FPT Cloud có kinh nghiệm government/enterprise nhiều hơn.

**AWS Singapore** nên loại trừ trừ khi luật sư confirm rằng compliance cho phép data ở Singapore — đừng assume được.

**Self-host** chỉ nên xét nếu có kế hoạch tăng team DevOps lên ít nhất 2-3 người trong 12 tháng.

Bạn đã có sơ bộ về compliance requirement cụ thể (Nghị định 13, ISO 27001, hay sector-specific như ngân hàng/y tế) chưa — điều đó sẽ quyết định liệu VNG hay FPT có đủ chứng nhận cần thiết không?

Level: complex (infrastructure decision khó đảo ngược, có yêu cầu compliance/pháp lý thực tế, budget production)

# So sánh Hosting cho SaaS B2B — 500 Enterprise Users tại VN

## Problem & Goal Summary

Lựa chọn nền tảng cloud/infrastructure cho SaaS B2B phục vụ 500 enterprise users tại Việt Nam. Yêu cầu cứng là data residency trong nước và compliance nghiêm ngặt. Ràng buộc vận hành là team chỉ có 1 DevOps với budget 50–100 triệu VND/tháng (~$2,000–$4,000 USD).

## Context & Requirements

| Ràng buộc | Chi tiết |
|---|---|
| **Users** | 500 enterprise B2B (không phải end-user cá nhân) |
| **Data residency** | Dữ liệu phải lưu trong nước (Việt Nam) |
| **Compliance** | Nghiêm ngặt — cần xác định cụ thể (Nghị định 13/2023? PCI-DSS? ISO 27001? ngành tài chính/y tế?) |
| **Team** | 1 DevOps — không thể vận hành hạ tầng phức tạp |
| **Budget** | 50–100 triệu VND/tháng |
| **Model** | SaaS B2B — uptime và SLA quan trọng với enterprise client |

**Lưu ý quan trọng:** "Compliance nghiêm ngặt" phụ thuộc hoàn toàn vào ngành. Tài chính/ngân hàng (Thông tư 09, NHNN), y tế, và dịch vụ công có yêu cầu khác nhau. Phân tích dưới đây dùng baseline là **Nghị định 13/2023/NĐ-CP** (bảo vệ dữ liệu cá nhân) và **Thông tư 06/2023/TT-BTTTT** (an toàn thông tin). Cần xác minh thêm nếu có yêu cầu ngành.

## Analysis

### Data Residency tại Việt Nam — Thực trạng

| Provider | DC tại VN | Cam kết pháp lý |
|---|---|---|
| VNG Cloud | ✅ HCM + HN | Hợp đồng bằng tiếng Việt, pháp nhân VN |
| FPT Cloud | ✅ HCM + HN | Hợp đồng bằng tiếng Việt, pháp nhân VN |
| AWS Singapore | ❌ Singapore region | Dữ liệu lưu tại SG — không đáp ứng data residency VN theo nghĩa literal |
| Self-host | ✅ Tùy chọn DC thuê tại VN | Phụ thuộc colocation provider |

> **Lưu ý:** AWS có thể đáp ứng một phần nếu dùng **AWS Local Zones** hoặc **AWS Outposts** tại VN — nhưng hiện tại (2024) chưa có AWS region đặt tại Việt Nam. Cần xác minh với AWS account team xem có Local Zone VN không.

### Khả năng vận hành với 1 DevOps

| Provider | Độ phức tạp vận hành | Phù hợp 1 DevOps? |
|---|---|---|
| VNG Cloud | Trung bình — managed services còn hạn chế | Được, nhưng cần setup nhiều hơn AWS |
| FPT Cloud | Trung bình — ecosystem tương tự VNG | Được, tương tự VNG |
| AWS Singapore | Thấp — mature managed services, tài liệu tốt nhất | Tốt nhất cho 1 DevOps về tool/automation |
| Self-host | Rất cao — toàn bộ stack tự quản lý | Rủi ro cao với 1 DevOps |

### Budget fit (cần xác minh với provider)

> **Không đoán con số cụ thể** — pricing VNG/FPT phụ thuộc hợp đồng enterprise, thường có discount khi commit. Liên hệ sales để có quote chính xác cho workload B2B 500 users.

Rough heuristic cho SaaS B2B 500 enterprise (không phải 500k concurrent):
- 500 enterprise users thường tương đương workload nhỏ-trung bình: vài VM/containers, managed DB, storage, network
- Budget 50–100M VND/tháng là **đủ rộng** cho cả VNG/FPT/AWS ở tier production
- Self-host: capex cao ban đầu (server, rack, UPS), opex thấp hơn về lý thuyết nhưng ẩn nhiều chi phí

## Scenarios & Solutions

### Scenario A — VNG Cloud (Managed)
**Stack:** VKE (Kubernetes), vDB (managed PostgreSQL/MySQL), vStorage, vLB, vCDN  
**Phù hợp khi:** Compliance đòi hỏi data phải ở VN theo pháp lý rõ ràng, cần hợp đồng tiếng Việt với pháp nhân VN, budget muốn tiết kiệm hơn AWS.

**Thực tế vận hành:** VKE (VNG Kubernetes Engine) khá mature, managed DB đã stable. Tuy nhiên ecosystem managed services ít hơn AWS — một số thứ sẽ phải tự deploy (monitoring, secret management, etc.). Support tiếng Việt là lợi thế khi gặp sự cố.

**Trade-off:** Ít tài liệu tiếng Anh hơn, community nhỏ hơn. 1 DevOps sẽ tốn thời gian setup ban đầu nhiều hơn.

---

### Scenario B — FPT Cloud (Managed)
**Stack:** FKE (Kubernetes), managed DB, object storage, WAF, DDoS protection  
**Phù hợp khi:** Muốn lựa chọn thay thế VNG với mức độ tương đương, hoặc enterprise client yêu cầu vendor diversity, hoặc đã có quan hệ với FPT ecosystem.

**Thực tế vận hành:** FPT Cloud có lợi thế về quan hệ enterprise VN — nhiều tập đoàn lớn đã dùng. Có thể mang lại lợi thế sales khi pitch enterprise clients. Tuy nhiên technical maturity cần đánh giá trực tiếp — không thể xác nhận từ ngoài.

**Trade-off:** Phụ thuộc vào quality đội support FPT Cloud thực tế (cần POC để đánh giá). Ecosystem tương tự VNG — ít managed services hơn AWS.

---

### Scenario C — AWS Singapore + Data Residency Workaround
**Stack:** EKS, RDS, S3, CloudFront, full managed services  
**Phù hợp khi:** Compliance không yêu cầu tuyệt đối dữ liệu ở VN (chỉ cần PDPD/Nghị định 13 mà không có yêu cầu localization cứng), hoặc team DevOps muốn dùng tool tốt nhất thị trường.

**Thực tế:** AWS Singapore = latency ~20–30ms từ VN (chấp nhận được cho SaaS). Mature managed services giúp 1 DevOps làm được nhiều hơn. Terraform/CDK ecosystem tốt nhất. Tuy nhiên dữ liệu không nằm ở VN — cần luật sư xác nhận xem có vấn đề pháp lý không với ngành cụ thể.

**Trade-off:** Data residency không đáp ứng nghĩa literal. Pricing bằng USD — biến động tỷ giá. Cần xác minh pháp lý trước khi chọn.

---

### Scenario D — Hybrid: VNG/FPT Cloud + AWS Singapore
**Stack:** Production data + regulated workload tại VNG/FPT; dev/staging + analytics/ML tại AWS Singapore  
**Phù hợp khi:** Cần data residency cho core data nhưng muốn dùng AWS tooling cho phần không regulated. Khi có compliance audit trail cụ thể cần ở VN, nhưng flexibility tốt hơn.

**Thực tế vận hành:** Phức tạp hơn nhiều với 1 DevOps — phải maintain 2 cloud, 2 billing, 2 networking setup. Chỉ nên xem xét khi scenario A/B không đủ cho một số workload cụ thể.

**Trade-off:** Overhead vận hành tăng gấp đôi. Với 1 DevOps, đây là rủi ro cao nhất về operational burden.

---

### Scenario E — Self-host tại DC thuê (Colocation)
**Stack:** Bare metal server thuê rack tại VNPT IDC / Viettel IDC / CMC Telecom, tự quản lý toàn bộ  
**Phù hợp khi:** Budget dài hạn ưu tiên opex thấp sau 2–3 năm, có thể thuê thêm DevOps, enterprise client yêu cầu dedicated hardware.

**Thực tế:** Với 1 DevOps, self-host là **rủi ro cao nhất**. Khi server chết lúc 2 giờ sáng, không có managed service nào giúp. MTTR (Mean Time to Recovery) phụ thuộc hoàn toàn vào 1 người. CapEx ban đầu cao (server enterprise grade + network + UPS).

**Trade-off:** Data residency tốt nhất, compliance dễ audit nhất — nhưng operational risk cao nhất với team nhỏ. Không khuyến nghị cho giai đoạn growth của SaaS.

## Key Considerations

1. **Compliance cụ thể là gì?** Nghị định 13 không yêu cầu data localization tuyệt đối — chỉ yêu cầu bảo vệ dữ liệu cá nhân. Nếu khách hàng là tài chính/ngân hàng/y tế/dịch vụ công, có thể có yêu cầu khác cứng hơn. Cần xác minh với luật sư/compliance officer trước khi loại AWS.

2. **1 DevOps là bottleneck thực sự.** Bất kỳ lựa chọn nào cũng cần đánh giá theo tiêu chí: "Khi người này nghỉ phép/bệnh/nghỉ việc, hệ thống có tự vận hành được không?" → Managed services là bắt buộc, không phải optional.

3. **SLA với enterprise client.** B2B SaaS thường phải cam kết 99.9% uptime. VNG/FPT Cloud đều có SLA — cần đọc kỹ thời gian response và compensation policy. So sánh với AWS SLA (thường cao hơn).

4. **Pricing cần confirm trực tiếp.** VNG Cloud và FPT Cloud thường có enterprise pricing khác list price — có thể negotiate khi commit. Liên hệ sales để có quote chính xác cho workload thực tế.

5. **POC trước quyết định.** Với budget 50–100M/tháng và 500 enterprise users, nên chạy POC 1 tháng trên cả VNG và FPT trước khi ký hợp đồng dài hạn.

## Recommended Approach

**Với ràng buộc 1 DevOps + data residency VN + compliance nghiêm ngặt: VNG Cloud (Scenario A) là điểm khởi đầu tốt nhất**, với lý do:

- Data residency cứng được đáp ứng
- Pháp nhân VN, hợp đồng tiếng Việt — dễ audit compliance
- Managed services (VKE + vDB) đủ để 1 DevOps vận hành được
- Support tiếng Việt khi incident
- Budget 50–100M/tháng phù hợp với tier production

**FPT Cloud (Scenario B) là lựa chọn song song** nếu enterprise client của bạn đã có quan hệ với FPT — có thể là lợi thế sales quan trọng.

**Không khuyến nghị Self-host (Scenario E)** với 1 DevOps ở giai đoạn này — rủi ro vận hành quá cao.

**AWS Singapore (Scenario C) cần xác minh pháp lý trước** — nếu ngành của bạn không có yêu cầu data localization cứng, AWS vẫn là lựa chọn tốt cho 1 DevOps về operational maturity.

> **Câu hỏi quan trọng nhất:** Compliance "nghiêm ngặt" của bạn thuộc ngành nào — tài chính, y tế, dịch vụ công, hay general B2B? Điều này quyết định liệu data residency có phải yêu cầu pháp lý cứng không, từ đó có loại được AWS hay không.

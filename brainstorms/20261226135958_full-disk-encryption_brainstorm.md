---
id: "20261226135958"
slug: full-disk-encryption
title: "Full Disk Encryption (FDE) — Phân tích các hướng tiếp cận"
request: "tạo 1 chủ đề về FDE và phân tích nó"
level: simple
status: superseded
---

# Full Disk Encryption (FDE) — Phân tích các hướng tiếp cận

## Scenarios

### 1. FDE bằng giải pháp có sẵn của OS

Dùng BitLocker (Windows), FileVault (macOS), hoặc LUKS/dm-crypt (Linux) — mã hoá toàn bộ ổ đĩa bằng công cụ tích hợp sẵn trong hệ điều hành.

- **Ưu điểm**: không cần cài thêm phần mềm, tích hợp sâu với boot process và TPM/Secure Enclave, hiệu năng tốt nhờ hardware acceleration (AES-NI). Quản lý key qua tài khoản OS (Microsoft account, iCloud, hoặc passphrase).
- **Nhược điểm**: mỗi OS một công cụ khác nhau — môi trường multi-OS phải quản lý nhiều giải pháp song song. Recovery key bị mất = mất dữ liệu. BitLocker chỉ có trên Windows Pro/Enterprise (bản Home không có đầy đủ).
- **Phù hợp khi**: fleet đồng nhất một OS, team nhỏ, không cần central management phức tạp.

### 2. FDE bằng giải pháp third-party (VeraCrypt, Symantec, McAfee)

Dùng phần mềm bên thứ 3 để mã hoá — có thể encrypt toàn ổ hoặc tạo encrypted container/volume.

- **Ưu điểm**: cross-platform (VeraCrypt chạy trên cả Windows/macOS/Linux), linh hoạt hơn (hidden volumes, plausible deniability với VeraCrypt). Enterprise solutions (Symantec Endpoint Encryption, McAfee Drive Encryption) có central management console, audit log, key escrow.
- **Nhược điểm**: thêm layer phần mềm = thêm điểm lỗi, pre-boot authentication có thể phức tạp hơn native. Chi phí license cho enterprise solutions — cần confirm với vendor. Performance overhead thường là 2–5% (cần đo lường trên workload thực tế).
- **Phù hợp khi**: môi trường multi-OS cần một giải pháp thống nhất, hoặc cần compliance reporting tập trung.

### 3. Hardware-based FDE (SED — Self-Encrypting Drive)

Mã hoá thực hiện ở firmware level của ổ cứng/SSD (chuẩn TCG Opal 2.0). Dữ liệu luôn được encrypt, key quản lý bởi drive controller.

- **Ưu điểm**: zero CPU overhead (mã hoá bằng chip trên drive), transparent với OS, instant secure erase (xoá key = dữ liệu không đọc được). Không phụ thuộc vào OS nên hoạt động với bất kỳ hệ điều hành nào.
- **Nhược điểm**: phụ thuộc vào firmware vendor — đã có nghiên cứu chỉ ra lỗ hổng trong implementation của một số SED (nghiên cứu Radboud University 2018 — cần xác minh với chuyên gia bảo mật cho model cụ thể). Không có visibility vào quá trình mã hoá (black box). Cần phần mềm quản lý riêng (sedutil, vendor tools).
- **Phù hợp khi**: hiệu năng là ưu tiên số 1, workload nặng I/O (database server, video editing), hoặc kết hợp với software FDE để có defense-in-depth.

### 4. FDE kết hợp MDM/UEM cho fleet doanh nghiệp

Triển khai FDE thông qua Mobile Device Management / Unified Endpoint Management (Intune, Jamf, Kandji) — enforce policy, escrow recovery key, monitor compliance status tự động.

- **Ưu điểm**: deploy và enforce FDE ở quy mô lớn, recovery key tự escrow về server (giảm rủi ro mất key), compliance dashboard real-time, tích hợp với conditional access (máy chưa encrypt → không vào mạng nội bộ).
- **Nhược điểm**: chi phí MDM/UEM — phụ thuộc hợp đồng, cần confirm trực tiếp với vendor. Phức tạp hơn trong setup ban đầu. Overkill cho team nhỏ < 10 máy.
- **Phù hợp khi**: doanh nghiệp từ 50+ endpoints, cần chứng minh compliance (ISO 27001, SOC 2, GDPR), hoặc ngành yêu cầu audit trail cho data-at-rest encryption.

## Recommended Approach

**Scenario 1 (OS-native FDE)** là điểm khởi đầu tốt nhất cho hầu hết trường hợp. Lý do:

- Không tốn thêm chi phí, không cần cài đặt thêm.
- TPM/Secure Enclave đã xử lý key management ở hardware level — đủ an toàn cho phần lớn use case.
- Performance impact gần như không có nhờ AES-NI (hầu hết CPU từ 2010 trở đi đều hỗ trợ).

**Nâng cấp lên Scenario 4** khi tổ chức lớn lên hoặc cần compliance — MDM/UEM wrap lên trên OS-native FDE (Intune quản lý BitLocker, Jamf quản lý FileVault) thay vì thay thế, nên migration path rất tự nhiên.

**Scenario 3 (SED)** nên dùng như layer bổ sung, không phải thay thế software FDE — defense-in-depth.

Bạn đang tìm hiểu FDE cho use case cụ thể nào — thiết bị cá nhân, fleet doanh nghiệp, hay server/data center?

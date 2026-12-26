---
id: "20261226140555"
slug: fde-co-ban
title: "FDE là gì — Giải thích cơ bản cho người mới"
request: "giải thích FDE từ gốc, người mới chưa biết gì"
level: simple
status: superseded
refines: "20261226140242"
---

# FDE là gì — Giải thích cơ bản cho người mới

## FDE trong một câu

**Full Disk Encryption (FDE)** = mã hoá toàn bộ ổ cứng, để nếu ai đó lấy được máy tính (mất cắp, thất lạc), họ không đọc được dữ liệu bên trong — chỉ thấy một đống ký tự vô nghĩa.

## Hình dung đơn giản

Tưởng tượng ổ cứng là một cuốn sổ ghi chép:

- **Không có FDE**: ai mở sổ ra cũng đọc được.
- **Có FDE**: mọi trang trong sổ đều được viết bằng mật mã. Chỉ ai có "chìa khoá" (mật khẩu hoặc chip bảo mật trên máy) mới giải mã để đọc.

Khi bạn bật máy và nhập mật khẩu → hệ điều hành dùng mật khẩu đó để "mở khoá" ổ cứng → bạn dùng bình thường, không thấy khác biệt gì. Khi máy tắt hoặc ai đó tháo ổ cứng ra → dữ liệu lại trở về trạng thái mã hoá, không đọc được.

## Tại sao cần FDE?

| Tình huống | Không có FDE | Có FDE |
|---|---|---|
| Laptop bị mất cắp | Kẻ cắp tháo ổ cứng ra, cắm vào máy khác → đọc được hết file, email, mật khẩu đã lưu | Kẻ cắp tháo ổ cứng ra → chỉ thấy dữ liệu đã mã hoá, không dùng được |
| Máy cũ đem thanh lý/bán | Dữ liệu có thể khôi phục dù đã xoá (phần mềm recovery) | Không giải mã được dù có recover file |
| Nhân viên mang laptop đi công tác | Rủi ro lộ dữ liệu nếu để quên ở sân bay, khách sạn | Dữ liệu vẫn an toàn dù máy bị người khác cầm |

## Scenarios — Các cách bật FDE

### 1. Bật tính năng có sẵn trên máy (đơn giản nhất)

Hầu hết máy tính hiện nay đều có sẵn công cụ FDE — chỉ cần bật lên:

- **Windows** → BitLocker (vào Settings → Privacy & Security → Device Encryption hoặc BitLocker). Bản Windows Pro/Enterprise có đầy đủ, bản Home có Device Encryption nhưng giới hạn hơn.
- **macOS** → FileVault (vào System Settings → Privacy & Security → FileVault → Turn On).
- **Linux** → LUKS (thường chọn lúc cài đặt OS, tick "Encrypt disk").

Bật xong, máy tự mã hoá nền — bạn dùng bình thường, hệ thống tự lo phần còn lại. Việc quan trọng nhất: **lưu recovery key** (mã dự phòng) ở nơi an toàn — mất key + quên mật khẩu = mất dữ liệu vĩnh viễn.

- **Phù hợp khi**: máy cá nhân, hoặc doanh nghiệp nhỏ muốn bảo vệ cơ bản mà không phức tạp.

### 2. Dùng phần mềm bên thứ 3 (VeraCrypt)

Phần mềm miễn phí, chạy trên Windows/Mac/Linux. Có thể mã hoá toàn bộ ổ hoặc tạo "két sắt ảo" (encrypted container) — một file trên máy hoạt động như ổ đĩa riêng, chỉ mở được bằng mật khẩu.

- **Phù hợp khi**: Windows Home không có BitLocker đầy đủ, hoặc chỉ muốn mã hoá một phần dữ liệu (folder nhạy cảm) thay vì toàn bộ ổ.

### 3. Doanh nghiệp quản lý tập trung qua MDM

MDM (Mobile Device Management) = phần mềm quản lý thiết bị từ xa. IT bật FDE cho tất cả máy trong công ty từ một chỗ, tự động lưu recovery key về server, và biết máy nào chưa mã hoá.

Ví dụ: Intune (Microsoft) quản lý BitLocker, Jamf quản lý FileVault.

- **Phù hợp khi**: công ty từ 20–30 máy trở lên, cần đảm bảo tất cả máy đều được mã hoá, không phụ thuộc từng nhân viên tự bật.

## Recommended Approach

Nếu bạn đang bắt đầu từ zero: **Scenario 1 — bật tính năng có sẵn trên máy**.

Cụ thể:
- **Mac**: vào System Settings → Privacy & Security → bật FileVault. Lưu recovery key vào iCloud hoặc ghi ra giấy cất nơi an toàn.
- **Windows Pro**: vào Settings → tìm "BitLocker" → bật. Lưu recovery key vào Microsoft account hoặc USB.
- **Windows Home**: vào Settings → Privacy & Security → Device Encryption (nếu máy hỗ trợ).

Mất khoảng 5–10 phút để bật. Máy tự mã hoá nền trong vài giờ (tuỳ dung lượng ổ), không ảnh hưởng đến việc dùng bình thường.

Bạn đang dùng Windows hay Mac — để hướng dẫn cụ thể hơn?

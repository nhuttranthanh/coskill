---
id: "20261227044428"
slug: antd-vs-tailwind
title: "Ant Design hay Tailwind + shadcn/ui cho frontend Next.js"
request: "so sánh giữa ant và tailwind nên dùng framework nào"
level: simple
status: active
---

# Ant Design hay Tailwind + shadcn/ui

**Quyết định của user:** cần nhanh thì dùng Ant Design; template tùy biến nhiều thì dùng Tailwind + shadcn/ui. Áp dụng theo dự án, mỗi dự án một bộ. Dự án FDE bán lẻ có POS nên dùng Tailwind + shadcn/ui.

## So sánh

| Tiêu chí | Ant Design 6 | Tailwind + shadcn/ui |
|---|---|---|
| Trang Admin (bảng, form, lọc) | Nhanh hơn, bảng có sẵn sắp xếp, lọc, phân trang | Phải tự ghép bảng với TanStack Table |
| POS (nút to, cảm ứng, ít bước) | Làm được nhưng phải chỉnh nhiều | Hợp hơn, tự do bố cục |
| Giao diện riêng từng khách | Đổi qua theme, khó khác hẳn kiểu Ant | Dễ hơn, code component nằm trong repo |
| JavaScript tải thêm | +249 KB gzip | +114 KB gzip |
| Form | Hệ form riêng | React Hook Form + Zod |
| Bảo trì | Nâng cấp qua npm | Tự giữ code component |

Số KB đo trên Next 16 với hai trang thử tương đương (form, chọn, lịch, bảng, hộp thoại), so với trang đăng nhập trống. Số thật khác theo từng màn hình.

## Scenarios

1. **Tailwind + shadcn/ui cho cả hai.** Phù hợp khi có POS hoặc cần thương hiệu riêng. Phải đầu tư một `DataTable` dùng chung cho Admin.
2. **Ant Design cho cả hai.** Phù hợp khi chủ yếu là quản lý và báo cáo. Admin xong sớm hơn, POS dễ mang dáng trang quản trị.
3. **Ant Design cho Admin, Tailwind cho POS.** Hai kiểu nút, hai cách làm form, hai theme. Chỉ nên khi hai khu vực tách hẳn và team đủ người.

## Recommended Approach

Scenario 1 cho dự án bán lẻ: POS cần bố cục tự do và phản hồi nhanh, và skeleton đã theo hướng này. Bù cho Admin bằng cách làm `DataTable` ngay ở trang danh sách sản phẩm đầu tiên.

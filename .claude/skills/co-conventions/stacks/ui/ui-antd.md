# UI kit: Ant Design

Dành cho dự án cần nhanh: chủ yếu bảng, form, báo cáo và chấp nhận giao diện có sẵn.

- Cài `antd` và `@ant-design/nextjs-registry`. Bọc app bằng `AntdRegistry` → `ConfigProvider` (locale `antd/locale/vi_VN`, theme token) trong `components/Providers.tsx`. Gỡ thư viện và cấu hình riêng của shadcn/ui, React Hook Form và Zod nếu không dùng.
- Dùng component Ant trước, không tự viết lại. File dùng component Ant là Client Component.
- Đổi thương hiệu qua `theme.token`, không ghi đè class `.ant-*`. Tailwind chỉ dùng cho bố cục (flex, grid, khoảng cách).
- Form: `Form` và `rules` của Ant, không dùng React Hook Form.
- Bảng: `Table` với phân trang phía server. `pagination.current` đếm từ 1, API đếm từ 0.
- Icon: `@ant-design/icons`. Toast lỗi mutation vẫn dùng `sonner` trong `Providers.tsx`.

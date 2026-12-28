# UI kit: Tailwind + shadcn/ui

Dành cho dự án tùy biến nhiều: có POS, trang cho khách hàng cuối, hoặc thương hiệu riêng.

- Lấy component bằng `npx shadcn@latest add <tên>` vào `components/ui/`; sửa trực tiếp trong đó khi cần. Không cài thêm bộ UI khác.
- Màu và bo góc lấy từ token trong `app/globals.css` (`bg-primary`, `text-muted-foreground`), không viết mã màu trong component. Đổi thương hiệu là đổi token.
- Form: React Hook Form + Zod.
- Bảng: dùng chung một `components/features/DataTable.tsx` (TanStack Table, phân trang phía server). Chưa có thì tạo ở trang danh sách đầu tiên.
- Icon: `lucide-react`. Toast: `sonner`.
- POS dùng cảm ứng: vùng bấm tối thiểu 44px.

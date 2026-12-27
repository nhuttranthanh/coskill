# Next.js Conventions

Stack: Next.js 16 (App Router, TypeScript strict), React 19, Tailwind 4, React Query, Zustand, Axios. Next.js chỉ làm UI và gọi Spring Boot; business logic nằm ở backend.

**Bộ UI:** xem dòng "UI kit" trong CLAUDE.md § Architecture, rồi chỉ đọc một file khi viết giao diện: `ui-shadcn.md` hoặc `ui-antd.md`. Chưa ghi thì hỏi user.

Code có sẵn trong `frontend/src/` là mẫu: đọc file cùng loại gần nhất rồi viết theo.

## Đặt file ở đâu

| Thứ | Vị trí và tên |
| --- | --- |
| Trang POS / Admin | `app/(pos)/pos/…`, `app/(admin)/admin/…` (URL `/pos`, `/admin`), folder kebab-case |
| UI dùng chung / theo nghiệp vụ | `components/ui/Button.tsx` / `components/features/ProductCard.tsx` |
| Gọi API | `lib/api/<domain>.ts`; URL khai báo trong `lib/api/routes.ts`; type trong `lib/api/types.ts` |
| Hook, util, store | `lib/hooks/useProducts.ts`, `lib/utils/formatCurrency.ts`, `stores/useCartStore.ts` |
| Type dùng chung một domain | `types/Product.types.ts` |

Tên type: `ProductCardProps`, `CreateProductRequest`, `ProductResponse`, `ProductListResponse`; Zod schema `createProductSchema`; enum value `UPPER_SNAKE_CASE`; handler `handleX`; boolean `is/has/can`.

Endpoint dự kiến: `/api/products` (`/{id}/skus`), `/api/orders`, `/api/inventories` (`/{id}/adjust`), `/api/customers`, `/api/auth/login`, `/api/auth/refresh`.

## Rules

- **Không dùng:** `app/api/`, Server Actions, Pages Router, Redux, CSS Modules.
- **Component:** Server Component mặc định; `"use client"` khi cần tương tác hoặc data cần đăng nhập (token chỉ có ở client). Mỗi file một component export, props có interface export riêng. Link nội bộ dùng `next/link`.
- **Data:** Client Component đọc và ghi qua React Query, gọi hàm trong `lib/api/`. Server Component chỉ `fetch` endpoint công khai. List trả `PageResponse<T>`, đọc `data.content`; API đếm trang từ 0.
- **Lỗi:** mutation lỗi đã có toast chung trong `Providers.tsx`, không tự thêm. Query lỗi thì màn hình tự hiển thị. Mỗi route segment có `error.tsx`.
- **Form, bảng, component:** theo file bộ UI; backend vẫn validate lại.
- **Style:** Tailwind, class có điều kiện dùng `cn()`.
- **State:** filter, sort, page để trên URL; Zustand chỉ cho state dùng chung nhiều màn hình; ô tìm kiếm debounce 300ms.
- **Auth token:** chỉ nằm trong `useAuthStore` (bộ nhớ), không ghi `localStorage`/`sessionStorage` vì XSS đọc được. Header Bearer và xử lý 401 đã có trong `lib/api/client.ts`, không làm lại ở nơi khác. Refresh token chưa chốt: hỏi user, không tự chọn.
- **Env:** `NEXT_PUBLIC_*` lộ ra trình duyệt, không chứa secret.

## Xong khi

`npm run lint` và `npm run typecheck` đạt. Hai lệnh này đã bắt `any`, `@ts-ignore`, `<img>`, import `../../`, Redux/SWR và component lồng nhau, nên không liệt kê lại ở trên.

## Code mẫu

Chưa có file tương tự trong `frontend/src/` thì đọc đúng mục cần trong `nextjs-patterns.md` (`grep -n '^## '` để tìm): Composition, Container/Presentational, Hook Composition, Debounce, URL as State, pattern bổ sung khi cần.

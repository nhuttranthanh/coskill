Level: simple

## Đặt tên hàm tính tổng giỏ hàng

## Scenarios

**`calculateCartTotal()`** — Rõ ràng nhất, dùng động từ `calculate` chỉ rõ có tính toán xảy ra. Phổ biến trong codebase thương mại điện tử.

**`getCartTotal()`** — Ngắn hơn, phong cách getter. Phù hợp khi hàm chủ yếu đọc/truy xuất giá trị đã tính sẵn.

**`sumCartItems()`** — Mô tả chính xác hành động (sum), nhấn mạnh đầu vào là items. Phù hợp khi muốn rõ ràng về cơ chế.

**`computeOrderTotal()`** — Dùng `order` thay `cart` nếu codebase đã có khái niệm `Order` (cart → order sau khi checkout).

## Recommended Approach

Dùng **`calculateCartTotal()`** — cân bằng tốt giữa rõ nghĩa và ngắn gọn, không bị hiểu nhầm là getter thuần túy, và nhất quán với naming convention phổ biến trong hầu hết JS/TS/Python codebases.

Ngoại lệ: nếu codebase đã thống nhất dùng `get` prefix cho mọi hàm tính toán → `getCartTotal()` cho nhất quán.

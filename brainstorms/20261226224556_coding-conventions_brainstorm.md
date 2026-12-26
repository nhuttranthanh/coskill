---
id: "20261226224556"
slug: coding-conventions
title: "Coding conventions cho Next.js + Spring Boot — dự án bán lẻ FDE"
request: "brainstorm coding conventions/rules cho Next.js và Spring Boot"
level: simple
status: active
---

# Coding conventions cho Next.js + Spring Boot — dự án bán lẻ FDE

Context: FDE project bán lẻ, team nhỏ (1–2 dev), modular monolith Spring Boot + Next.js App Router, Docker Compose. Conventions cần đủ để code nhất quán nhưng không nặng nề cho team nhỏ.

## Scenarios

### 1. Next.js Conventions

**Project structure — feature-based:**

```text
frontend/src/
├── app/                     # App Router
│   ├── (pos)/               # Route group: POS
│   │   ├── sale/page.tsx
│   │   └── layout.tsx
│   ├── (admin)/             # Route group: Admin
│   │   ├── products/page.tsx
│   │   ├── inventory/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── customers/page.tsx
│   │   ├── reports/page.tsx
│   │   └── layout.tsx
│   ├── login/page.tsx
│   └── layout.tsx           # Root layout
├── components/
│   ├── ui/                  # Reusable UI (Button, Input, Table, Modal)
│   └── features/            # Domain components (ProductCard, OrderSummary)
├── lib/
│   ├── api/                 # API client + endpoints
│   │   ├── client.ts        # Axios instance, interceptors, error handling
│   │   ├── products.ts      # getProducts(), createProduct(), ...
│   │   ├── orders.ts
│   │   └── types.ts         # API response/request types
│   ├── hooks/               # Custom hooks
│   └── utils/               # Format tiền, ngày, SKU helpers
├── stores/                  # Zustand stores (nếu cần client state)
└── types/                   # Shared TypeScript types
```

**Naming:**

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Component file | PascalCase | `ProductCard.tsx` |
| Non-component file | camelCase | `formatCurrency.ts` |
| Route folders | kebab-case | `app/(admin)/products/` |
| Type/Interface | PascalCase, không prefix I | `Product`, `OrderItem` |
| Hook | camelCase, prefix use | `useProducts()` |
| Zustand store | camelCase, prefix use | `useCartStore` |
| Env variable | NEXT_PUBLIC_ prefix cho client | `NEXT_PUBLIC_API_URL` |

**Rules:**

- **TypeScript strict mode** — không dùng `any`, dùng `unknown` nếu chưa biết type.
- **Server Components by default** — chỉ thêm `"use client"` khi cần interactivity (onClick, useState, useEffect). Trang admin liệt kê data = Server Component. POS cần tương tác nhanh = Client Component.
- **Data fetching:** Server Components dùng `fetch` trực tiếp gọi Spring Boot API (server-to-server, không cần CORS). Client Components dùng SWR hoặc React Query cho cache + revalidation.
- **CSS: Tailwind CSS** — không viết CSS files riêng. Component cần style phức tạp → dùng `clsx` + Tailwind. UI kit: shadcn/ui (copy component vào project, không phải dependency).
- **Form:** React Hook Form + Zod validation — validate cả client lẫn server side.
- **Error handling:** Next.js `error.tsx` per route segment. API errors → toast notification (không alert).
- **Không dùng:** Redux (quá nặng cho project này), CSS Modules (Tailwind đủ), Pages Router (chỉ App Router).

**Code pattern — API client:**

```typescript
// lib/api/client.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// lib/api/products.ts
export async function getProducts(params?: ProductFilter): Promise<Product[]> {
  const { data } = await api.get("/api/products", { params });
  return data;
}
```

### 2. Spring Boot Conventions

**Project structure — package-by-feature (modular monolith):**

```text
backend/src/main/java/com/retail/
├── RetailApplication.java
├── common/                    # Shared: base entity, exceptions, utils
│   ├── BaseEntity.java        # id, createdAt, updatedAt
│   ├── exception/
│   │   ├── ResourceNotFoundException.java
│   │   └── GlobalExceptionHandler.java
│   └── config/
│       ├── SecurityConfig.java
│       └── CorsConfig.java
├── product/
│   ├── Product.java           # Entity
│   ├── Sku.java               # Entity
│   ├── ProductRepository.java # Spring Data JPA
│   ├── ProductService.java    # Business logic
│   ├── ProductController.java # REST controller
│   ├── dto/
│   │   ├── CreateProductRequest.java
│   │   ├── UpdateProductRequest.java
│   │   └── ProductResponse.java
│   └── ProductMapper.java     # Entity ↔ DTO mapping
├── inventory/
│   ├── Inventory.java
│   ├── InventoryRepository.java
│   ├── InventoryService.java
│   ├── InventoryController.java
│   └── dto/
├── order/
├── customer/
└── report/
```

**Naming:**

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Entity | Noun, singular | `Product`, `OrderItem` |
| Repository | EntityName + Repository | `ProductRepository` |
| Service | EntityName + Service | `ProductService` |
| Controller | EntityName + Controller | `ProductController` |
| DTO request | Action + EntityName + Request | `CreateProductRequest` |
| DTO response | EntityName + Response | `ProductResponse` |
| Mapper | EntityName + Mapper | `ProductMapper` |
| Table name | snake_case, plural | `products`, `order_items` |
| Column name | snake_case | `created_at`, `unit_price` |
| REST endpoint | plural noun, kebab-case | `/api/products`, `/api/order-items` |

**Rules:**

- **Java 21** — dùng record cho DTO (immutable, ít boilerplate), sealed interface khi cần.
- **Spring Boot 3.2+** — dùng virtual threads nếu cần (nhiều I/O concurrent).
- **JPA/Hibernate** cho entity mapping. Repository dùng Spring Data JPA interface methods + `@Query` khi cần custom.
- **DTO tách khỏi Entity** — Controller nhận/trả DTO, Service xử lý Entity. Không bao giờ trả Entity trực tiếp qua API (tránh lộ internal structure, circular reference).
- **Flyway** cho database migration — mỗi migration 1 file `V001__create_products.sql`. Không dùng Hibernate auto DDL ở production.
- **Validation:** `jakarta.validation` trên DTO (`@NotBlank`, `@Positive`, `@Size`). Validate ở controller layer, business rule validate ở service layer.
- **Exception handling:** `GlobalExceptionHandler` với `@RestControllerAdvice`. Trả JSON error thống nhất: `{ "error": "...", "message": "...", "status": 400 }`.
- **Testing:** JUnit 5 + Mockito cho unit test. Testcontainers cho integration test (PostgreSQL container thật, không mock DB).
- **Build:** Maven (phổ biến hơn Gradle trong enterprise Java, dễ bàn giao cho team khách).
- **Không dùng:** Lombok (`@Data`, `@Builder` — dùng record thay thế cho DTO, Entity viết tay cho rõ ràng), MyBatis (JPA đủ cho bài toán này), `spring-boot-starter-data-rest` (auto-expose quá nhiều, FDE cần kiểm soát API).

**Code pattern — module communication qua interface:**

```java
// product/ProductService.java
public interface ProductService {
    ProductResponse getById(Long id);
    ProductResponse getBySkuCode(String skuCode);
}

// order/OrderService.java — gọi ProductService qua interface, không import internal
@Service
public class OrderServiceImpl implements OrderService {
    private final ProductService productService;
    // ...
}
```

**Code pattern — DTO dùng record:**

```java
// product/dto/CreateProductRequest.java
public record CreateProductRequest(
    @NotBlank String name,
    @NotBlank String categoryCode,
    List<CreateSkuRequest> skus
) {}

// product/dto/ProductResponse.java
public record ProductResponse(
    Long id,
    String name,
    String categoryCode,
    List<SkuResponse> skus,
    LocalDateTime createdAt
) {}
```

### 3. Shared Conventions (cả FE + BE)

**API contract:**

- REST, JSON. Endpoint prefix: `/api/`.
- List endpoint trả paginated: `{ "content": [...], "page": 0, "size": 20, "totalElements": 100 }` (Spring Page format — Next.js parse trực tiếp).
- Error format thống nhất: `{ "error": "NOT_FOUND", "message": "Product not found", "status": 404 }`.
- Auth: JWT Bearer token trong header `Authorization`. Spring Security issue token, Next.js lưu ở httpOnly cookie hoặc memory (không localStorage — XSS risk).

**Git workflow:**

- Branch từ `dev`, PR vào `dev`, `dev` merge vào `main`.
- Commit message: conventional commits — `feat(product): add SKU management`, `fix(order): correct inventory deduction`.
- 1 PR = 1 feature hoặc 1 fix. Không gộp nhiều feature vào 1 PR.

**Docker:**

- Dev: `docker compose up` chạy tất cả.
- Mỗi service có Dockerfile riêng với multi-stage build.
- Env variables: `.env` file (gitignore) + `.env.example` (commit) làm template.

## Recommended Approach

Conventions này đủ cho team 1–2 dev bắt đầu. Hai nguyên tắc chung:

1. **Consistency > perfection** — chọn 1 cách và giữ nhất quán. Convention ở trên không phải "cách tốt nhất tuyệt đối" mà là bộ quyết định đã chọn để không phải suy nghĩ lại mỗi lần viết code.
2. **Modular = dễ đổi** — package-by-feature ở BE, feature folder ở FE. Khi cần tách microservice hoặc đổi framework cho 1 phần, chỉ cần move 1 package/folder.

Conventions này sẽ trở thành nội dung skill `/conventions` — chia thành `stacks/nextjs.md` và `stacks/springboot.md`, phần shared đưa vào `SKILL.md` hoặc `CLAUDE.md`.

Bạn muốn tôi tạo skill `/conventions` từ brainstorm này luôn không?

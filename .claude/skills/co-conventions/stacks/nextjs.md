# Next.js Conventions

## Stack

- Next.js 16+ (App Router, TypeScript strict), React 19, Node 24 LTS
- Tailwind CSS 4 + shadcn/ui
- React Hook Form + Zod (forms + validation)
- React Query (client-side data fetching)
- Zustand (client state, chỉ khi cần)
- Axios (API client)

## Project structure

```text
frontend/src/
├── app/                     # App Router
│   ├── (pos)/pos/           # Route group POS → URL /pos
│   ├── (admin)/admin/       # Route group Admin → URL /admin
│   ├── login/page.tsx
│   └── layout.tsx
├── components/
│   ├── Providers.tsx        # React Query provider + toast lỗi mutation
│   ├── ui/                  # Reusable: Button, Input, Table, Modal
│   └── features/            # Domain: ProductCard, OrderSummary
├── lib/
│   ├── api/                 # API client + typed endpoints
│   │   ├── client.ts        # Axios instance, interceptors
│   │   ├── routes.ts        # API_ROUTES — tập trung mọi endpoint URLs
│   │   ├── products.ts      # getProducts(), createProduct()
│   │   └── types.ts         # API response/request types
│   ├── hooks/               # Custom hooks
│   └── utils/               # formatCurrency, formatDate, SKU helpers
├── stores/                  # Zustand stores
└── types/                   # Shared TypeScript types
```

## Naming

### Files & Folders

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Component file | PascalCase | `ProductCard.tsx` |
| Hook file | camelCase, prefix `use` | `useProducts.ts` |
| Store file | camelCase, prefix `use` | `useCartStore.ts` |
| Util file | camelCase, mô tả chức năng | `formatCurrency.ts`, `parseSku.ts` |
| API file | camelCase, theo domain | `products.ts`, `orders.ts` |
| Type file (shared) | camelCase | `types.ts` (gom types chung của folder) |
| Type file (domain) | PascalCase + `.types` | `Product.types.ts` (types riêng 1 domain) |
| Route folders | kebab-case | `app/(admin)/admin/products/` |
| Route files | đúng tên Next.js quy định | `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` |
| Folders trong lib/ | kebab-case | `lib/api/`, `lib/hooks/`, `lib/utils/` |

### Types & Interfaces

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Type/Interface | PascalCase, không prefix `I` | `Product`, `OrderItem` |
| Props type | Component + `Props` | `ProductCardProps`, `OrderTableProps` |
| API request | Action + Entity + `Request` | `CreateProductRequest`, `UpdateOrderRequest` |
| API response | Entity + `Response` | `ProductResponse`, `OrderListResponse` |
| Enum | PascalCase, values UPPER_SNAKE_CASE | `OrderStatus.PENDING`, `PaymentMethod.CASH` |
| Zod schema | camelCase + `Schema` | `createProductSchema`, `loginSchema` |

### Variables & Functions

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Hook | camelCase, prefix `use` | `useProducts()`, `useCartStore()` |
| Event handler | prefix `handle` | `handleSubmit`, `handleAddToCart` |
| API function | verb + Noun | `getProducts()`, `createOrder()` |
| Util function | verb + Noun | `formatCurrency()`, `parseSku()` |
| Boolean | prefix `is`/`has`/`can` | `isLoading`, `hasError`, `canEdit` |
| Constants | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE`, `DEFAULT_CURRENCY` |
| Env variable | `NEXT_PUBLIC_` prefix cho client | `NEXT_PUBLIC_API_URL` |

## Rules

### Vai trò Next.js

- **Chỉ làm UI + gọi API.** Toàn bộ business logic nằm ở Spring Boot.
- Không tạo API Routes / Route Handlers (`app/api/`). Mọi data đều từ Spring Boot API.
- Không viết business logic ở FE — chỉ validation form (UX), format hiển thị, state UI.

### TypeScript

- `strict: true` — không tắt, không dùng `@ts-ignore`.
- Không dùng `any`. Dùng `unknown` nếu chưa biết type.
- Export type/interface rõ ràng cho mọi component props.

### Import

- Path alias `@/` thay vì relative path dài: `@/components/ui/Button` thay vì `../../../components/ui/Button`.
- Thứ tự import: React/Next → thư viện ngoài → `@/` internal → relative.
- `index.ts` barrel export chỉ dùng ở `components/ui/` — không lạm dụng.

### Components

- **Server Components by default.** Chỉ thêm `"use client"` khi cần interactivity (onClick, useState, useEffect).
  - Admin liệt kê data công khai → Server Component; data cần đăng nhập → Client Component (token chỉ có ở client, xem mục Auth token)
  - POS cần tương tác nhanh → Client Component
- 1 component = 1 file. Không gom nhiều exported components trong 1 file.
- Không nested component definition (function trong function) — tách ra ngoài hoặc file riêng.
- Props nhiều hơn 3 → tách interface riêng.
- Thứ tự trong component: types → constants → hook calls → handlers → early returns → JSX.

### Data fetching

- Server Components: `fetch` trực tiếp gọi Spring Boot API (server-to-server, không CORS), chỉ cho endpoint không cần đăng nhập.
- Client Components: React Query cho cache + revalidation.
- Mọi endpoint đều trỏ về Spring Boot — không có internal Next.js API.

### Styling

- Tailwind CSS — không viết CSS files riêng.
- Component cần conditional classes → `cn()` ở `lib/utils/cn.ts` (`clsx` + `tailwind-merge`).
- UI primitives: shadcn/ui (copy vào project, không phải npm dependency).

### Forms

- React Hook Form + Zod schema.
- Validate client + server side.

### Error handling

- `error.tsx` per route segment.
- API errors → toast notification (không `alert()`).

### Next.js built-in

- Images: dùng `next/image` — không `<img>` tag.
- Links: dùng `next/link` — không `<a>` tag cho internal navigation.
- Fonts: dùng `next/font` — không import từ Google CDN.

### Security

- Sanitize user input trước khi render (chống XSS).
- Không để secret/token trong code — chỉ dùng env variables.
- `NEXT_PUBLIC_` chỉ cho giá trị an toàn (API URL), không cho secret.

### Auth token

- Xác thực bằng JWT qua header `Authorization: Bearer <token>`, khớp CLAUDE.md § Architecture (Spring Security + JWT).
- Gắn header một chỗ duy nhất: request interceptor của `lib/api/client.ts`. Không tự thêm header ở từng API function.
- Access token giữ trong bộ nhớ (Zustand store, không persist). Không lưu `localStorage` hay `sessionStorage` (XSS đọc được).
- Response 401 → xóa token trong store và chuyển về `/login`. Trừ 401 của API login (sai mật khẩu): form tự hiển thị lỗi.
- Chưa chốt: cách khôi phục phiên sau khi tải lại trang (refresh token lưu ở đâu). Quyết định riêng khi làm task đăng nhập, không tự chọn trong code.

### Patterns

#### 1. Composition — ghép component nhỏ thành UI lớn

```tsx
// ✅ Composition qua children + slots
function PageLayout({ title, actions, children }: PageLayoutProps) {
  return (
    <div>
      <header>
        <h1>{title}</h1>
        <div>{actions}</div>
      </header>
      <main>{children}</main>
    </div>
  );
}

// Sử dụng — linh hoạt, không cần sửa PageLayout khi thêm nội dung mới
<PageLayout title="Sản phẩm" actions={<CreateButton />}>
  <ProductTable data={products} />
</PageLayout>
```

**Tránh:**

- Truyền JSX qua props thay vì dùng `children` khi chỉ có 1 slot chính.
- Tạo component "god" nhận hàng chục props để render mọi biến thể — tách thành nhiều component nhỏ compose lại.
- Dùng `cloneElement` hoặc manipulate children — khó debug, dùng slot props thay thế (`header`, `footer`, `sidebar`).

#### 2. Container / Presentational — tách data khỏi UI

```tsx
// Container — xử lý data, trạng thái, gọi API
"use client";
function ProductListContainer() {
  const { data, isLoading, error } = useProducts();
  const [search, setSearch] = useState("");

  const filtered = data?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <Loading />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <ProductListView
      products={filtered ?? []}
      search={search}
      onSearchChange={setSearch}
    />
  );
}

// Presentational — chỉ nhận props, render UI, không biết data từ đâu
function ProductListView({ products, search, onSearchChange }: ProductListViewProps) {
  return (
    <div>
      <SearchInput value={search} onChange={onSearchChange} />
      <ProductTable data={products} />
    </div>
  );
}
```

**Tránh:**

- Presentational component gọi hooks fetch data (`useQuery`) — nó phải chỉ nhận props.
- Container trả JSX phức tạp — container chỉ wiring logic rồi delegate render cho presentational.
- Tạo container cho mọi component — chỉ tách khi component có logic data fetching hoặc state phức tạp.

#### 3. Hook Composition — gom logic tái sử dụng

```tsx
// Gom form + validation + API submit thành 1 hook
function useProductForm(productId?: number) {
  const form = useForm<CreateProductRequest>({
    resolver: zodResolver(createProductSchema),
    defaultValues: { name: "", categoryCode: "", skus: [] },
  });

  // Load data khi edit
  const { data: product } = useQuery({
    queryKey: ["products", productId],
    queryFn: () => getProduct(productId!),
    enabled: !!productId,
  });

  useEffect(() => {
    if (product) form.reset(product);
  }, [product]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (productId) {
      await updateProduct(productId, values);
    } else {
      await createProduct(values);
    }
  });

  return { form, handleSubmit, isEdit: !!productId };
}

// Component sạch — chỉ còn UI
function ProductFormPage({ productId }: { productId?: number }) {
  const { form, handleSubmit, isEdit } = useProductForm(productId);

  return (
    <form onSubmit={handleSubmit}>
      <Input {...form.register("name")} />
      <Button type="submit">{isEdit ? "Cập nhật" : "Tạo mới"}</Button>
    </form>
  );
}
```

**Tránh:**

- Hook trả về JSX — hook trả data/handlers, component tự render.
- Gom quá nhiều concern không liên quan vào 1 hook — `useProductForm` không nên chứa logic giỏ hàng.
- Custom hook chỉ wrap 1 hook khác mà không thêm logic — dùng hook gốc trực tiếp.

#### 4. Debounce — giảm API call cho search/filter

```tsx
function useDebounce<T>(value: T, delay: number = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// Sử dụng — search sản phẩm trong POS
function ProductSearch() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  // Chỉ gọi API khi debouncedQuery thay đổi (sau 300ms ngừng gõ)
  const { data: products } = useQuery({
    queryKey: ["products", { q: debouncedQuery }],
    queryFn: () => getProducts({ q: debouncedQuery }),
    enabled: !!debouncedQuery,
  });

  return (
    <div>
      <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} />
      <ProductTable data={products?.content ?? []} />
    </div>
  );
}
```

**Tránh:**

- Debounce submit form — form submit chỉ xảy ra 1 lần, debounce vô nghĩa. Chỉ debounce input thay đổi liên tục.
- Delay quá lớn (> 500ms) — user cảm giác lag. 200-300ms là phù hợp cho search.
- Debounce mọi input — chỉ dùng khi input trigger API call hoặc tính toán nặng.

#### 5. URL as State — filter/sort/pagination qua URL

```tsx
"use client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

function useUrlFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = {
    page: Number(searchParams.get("page")) || 1,
    sort: searchParams.get("sort") || "name",
    category: searchParams.get("category") || "",
    q: searchParams.get("q") || "",
  };

  const setFilters = (updates: Partial<typeof filters>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, String(value));
      else params.delete(key);
    });
    if (!("page" in updates)) params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  return { filters, setFilters };
}

// URL: /products?category=food&page=2&sort=price
function ProductListPage() {
  const { filters, setFilters } = useUrlFilters();
  const { data } = useQuery({
    queryKey: ["products", filters],
    // URL đếm trang từ 1, API đếm từ 0
    queryFn: () => getProducts({ ...filters, page: filters.page - 1 }),
  });

  return (
    <div>
      <CategoryFilter value={filters.category} onChange={(v) => setFilters({ category: v })} />
      <SortSelect value={filters.sort} onChange={(v) => setFilters({ sort: v })} />
      <ProductTable data={data?.content ?? []} />
      <Pagination page={filters.page} onChange={(p) => setFilters({ page: p })} />
    </div>
  );
}
```

**Tránh:**

- Lưu sensitive data trong URL (token, userId) — URL hiển thị trên browser và lưu history.
- Dùng URL state cho transient UI state (modal open, tooltip) — `useState` phù hợp hơn.
- Mỗi component tự đọc/ghi `searchParams` — dùng 1 hook tập trung (`useUrlFilters`) để tránh race condition.

---

#### Patterns bổ sung khi cần

Chỉ thêm khi gặp use case thực tế, không thêm sớm:

| Pattern | Khi nào thêm |
| --- | --- |
| Context + Provider | Cần share state xuyên component tree (Auth, Cart POS) |
| Optimistic Update | UX cần phản hồi tức thì (thêm giỏ hàng, toggle trạng thái) |
| Memoization (`memo`, `useMemo`) | Profiler cho thấy render chậm, không memo phòng ngừa |
| Code Splitting (`lazy`) | Bundle > 200KB, tách route Admin/POS/Report |
| Virtualization | Danh sách > 100 items render cùng lúc |

### API client pattern

```typescript
// lib/api/client.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

```typescript
// lib/api/routes.ts — tập trung mọi endpoint, không hardcode rải rác
export const API_ROUTES = {
  products: {
    list:   "/api/products",
    detail: (id: number) => `/api/products/${id}`,
    skus:   (id: number) => `/api/products/${id}/skus`,
  },
  orders: {
    list:   "/api/orders",
    detail: (id: number) => `/api/orders/${id}`,
  },
  inventory: {
    list:   "/api/inventories",
    adjust: (id: number) => `/api/inventories/${id}/adjust`,
  },
  customers: {
    list:   "/api/customers",
    detail: (id: number) => `/api/customers/${id}`,
  },
  auth: {
    login:   "/api/auth/login",
    refresh: "/api/auth/refresh",
  },
} as const;
```

```typescript
// lib/api/products.ts — import từ routes, không hardcode URL
import { API_ROUTES } from "./routes";

export async function getProducts(params?: ProductFilter): Promise<ProductListResponse> {
  const { data } = await api.get<ProductListResponse>(API_ROUTES.products.list, { params });
  return data;
}

export async function getProduct(id: number): Promise<ProductResponse> {
  const { data } = await api.get<ProductResponse>(API_ROUTES.products.detail(id));
  return data;
}
```

## Không dùng

- Redux (quá nặng cho project này)
- CSS Modules (Tailwind đủ)
- Pages Router (chỉ App Router)
- `localStorage` / `sessionStorage` cho auth token (XSS risk) — dùng Bearer header với token trong bộ nhớ (xem Auth token)
- API Routes / Route Handlers (`app/api/`) — BE là Spring Boot, Next.js chỉ làm UI
- Server Actions cho mutations — gọi Spring Boot API trực tiếp thay vì proxy qua Next.js

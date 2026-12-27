# Next.js Patterns — code mẫu

Chỉ đọc mục cần dùng. Rule chung nằm ở `nextjs.md`.

## 1. Composition — ghép component nhỏ thành UI lớn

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

## 2. Container / Presentational — tách data khỏi UI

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

## 3. Hook Composition — gom logic tái sử dụng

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

## 4. Debounce — giảm API call cho search/filter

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

## 5. URL as State — filter/sort/pagination qua URL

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


## Patterns bổ sung khi cần

Chỉ thêm khi gặp use case thực tế, không thêm sớm:

| Pattern | Khi nào thêm |
| --- | --- |
| Context + Provider | Cần share state xuyên component tree (Auth, Cart POS) |
| Optimistic Update | UX cần phản hồi tức thì (thêm giỏ hàng, toggle trạng thái) |
| Memoization (`memo`, `useMemo`) | Profiler cho thấy render chậm, không memo phòng ngừa |
| Code Splitting (`lazy`) | Bundle > 200KB, tách route Admin/POS/Report |
| Virtualization | Danh sách > 100 items render cùng lúc |

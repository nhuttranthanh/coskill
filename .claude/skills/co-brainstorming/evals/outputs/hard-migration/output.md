Level: simple — user đang explore trước khi quyết định, không phải commit implement ngay.

# PostgreSQL → MongoDB Migration cho hệ thống 50M orders, 10K req/s

## Scenarios

### Scenario 1: Chỉ migrate Product Catalog sang MongoDB, giữ nguyên Orders ở PostgreSQL (Polyglot Persistence)

Nhận ra rằng vấn đề thực sự là **product catalog cần flexible schema** — không phải orders. Orders vẫn nằm ở PostgreSQL với 5 FK nguyên vẹn. MongoDB chạy song song chỉ cho catalog.

Với 10K req/s trên orders table, không cần chạm vào nó. Catalog và orders giao tiếp qua `product_id` như một soft reference — không có FK constraint cross-database, nhưng application code enforce consistency.

```python
# Orders service vẫn query PostgreSQL
order = db.query("SELECT * FROM orders WHERE id = %s", order_id)

# Product detail fetch từ MongoDB
product = mongo.products.find_one({"_id": order["product_id"]})
```

**Phù hợp khi**: Vấn đề gốc rễ là catalog schema cần flexible (attributes biến đổi theo category), team không muốn rủi ro với orders, và có thể chấp nhận eventual consistency giữa hai database cho một số flows.

**Rủi ro chính**: Không còn DB-level FK enforcement giữa orders và products — cần application-level consistency checks.

---

### Scenario 2: PostgreSQL JSONB cho Product Catalog — không cần MongoDB

PostgreSQL 12+ hỗ trợ JSONB rất mạnh với GIN index. Flexible schema có thể đạt được ngay trong PostgreSQL hiện tại mà không thêm infrastructure.

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  attributes JSONB,  -- flexible per category
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_products_attributes ON products USING GIN (attributes);

-- Query flexible attributes
SELECT * FROM products
WHERE attributes @> '{"color": "red", "material": "cotton"}';
```

Orders giữ nguyên FK tới `products.id`. Không có migration nào cả.

**Phù hợp khi**: Team muốn flexible schema nhưng không muốn vận hành thêm một database. PostgreSQL JSONB đạt ~90% use cases của MongoDB document store.

**Rủi ro chính**: Nếu use case thực sự cần deeply nested documents hoặc array-heavy queries phức tạp, JSONB có thể verbose hơn MongoDB query API. Nhưng với catalog thông thường, thường là đủ.

---

### Scenario 3: Migrate toàn bộ sang MongoDB — Big Bang với dual-write period

Migration toàn bộ: orders + tất cả 5 related tables chuyển sang MongoDB. Dùng pattern dual-write trong N tuần để đảm bảo data consistency trước khi cut over.

Với 50M rows và 10K req/s, đây là approach **rủi ro nhất**:
- 5 FK relationships phải được re-model thành embedded documents hoặc manual references
- Downtime window hoặc live migration với dual-write rất phức tạp ở 10K req/s
- Rollback plan cực kỳ khó nếu phát hiện issue sau cut-over

```javascript
// Orders document trong MongoDB — FK relationships trở thành embedded hoặc ref
{
  _id: ObjectId("..."),
  customer_id: "cust_123",
  items: [
    { product_id: "prod_456", qty: 2, price: 99.99 }
  ],
  shipping_address: { ... },
  status: "shipped"
}
```

**Phù hợp khi**: Team có lý do mạnh hơn "flexible catalog" — ví dụ orders schema cũng thực sự cần flexible, hoặc muốn horizontal sharding tự nhiên.

**Rủi ro chính**: Với constraint hiện tại (50M rows, 5 FK, 10K req/s), đây là over-engineering cho bài toán catalog schema. Chi phí và rủi ro rất cao so với lợi ích.

---

### Scenario 4: Strangler Fig — migrate dần dần theo service boundary

Thay vì migrate database, tách hệ thống thành services theo domain. Product Catalog Service ra riêng với MongoDB. Orders Service giữ PostgreSQL. Hai service giao tiếp qua API.

```
Orders Service (PostgreSQL)          Product Catalog Service (MongoDB)
├── orders (50M rows, 5 FK)    ←→    ├── products (flexible schema)
├── customers                         ├── categories
└── payments                          └── product_variants
```

**Phù hợp khi**: Team đang hướng tới microservices anyway, có bandwidth để vận hành 2 services độc lập, và muốn clear ownership boundary giữa catalog và transactional data.

**Rủi ro chính**: Operational overhead tăng. Cross-service queries cần API calls hoặc denormalization, không còn JOIN đơn giản.

---

## Recommended Approach

Với constraint cụ thể — **50M rows, 5 FK, 10K req/s** — và lý do migration là **flexible schema cho product catalog**, Scenario 1 (Polyglot) hoặc Scenario 2 (JSONB) là fit nhất:

**Nên thử Scenario 2 trước** (PostgreSQL JSONB): zero migration risk, không thêm infrastructure, FK integrity giữ nguyên. Nếu JSONB đủ cho catalog use case của team, không cần MongoDB.

**Nếu catalog thực sự cần MongoDB** (deeply nested variant trees, complex document queries), dùng Scenario 1 — chỉ migrate catalog, không đụng orders. Chi phí thấp, rủi ro thấp, 5 FK không bị ảnh hưởng.

Scenario 3 (full migration) chỉ hợp lý nếu có lý do mạnh hơn flexible catalog — và với 10K req/s, cần plan dual-write rất cẩn thận.

**Câu hỏi quyết định**: Product catalog cần flexible schema như thế nào — là attributes biến đổi theo category (JSONB đủ), hay là deeply nested document structure với complex queries mà PostgreSQL thực sự khó xử lý?

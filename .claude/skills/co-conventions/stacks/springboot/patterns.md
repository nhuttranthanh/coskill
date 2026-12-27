# Spring Boot Patterns — code mẫu

Chỉ đọc mục cần dùng. Rule chung nằm ở `springboot.md`.

## Patterns đang dùng

Conventions hiện tại đã áp dụng các pattern sau (không cần thêm code — đã có trong `springboot.md`):

| Pattern | Thể hiện qua | Mục đích |
| --- | --- | --- |
| Repository | `ProductRepository` extends JpaRepository | Trừu tượng hoá data access |
| Service Layer | `ProductService` (interface) + `ProductServiceImpl` | Tập trung business logic |
| DTO (Data Transfer Object) | Java record: `CreateProductRequest`, `ProductResponse` | Tách API contract khỏi entity |
| Dependency Injection | Constructor injection, interface-based | Loose coupling giữa modules |
| Mapper | `ProductMapper` (static methods viết tay) | Chuyển đổi Entity ↔ DTO tập trung |
| MVC | Controller → Service → Repository | Tách tầng xử lý |

## 1. Domain Event — decouple side-effect giữa modules

Khi tạo đơn hàng cần trigger nhiều hành động (trừ tồn kho, tính loyalty, ghi audit log) — dùng Spring `ApplicationEvent` thay vì inject trực tiếp.

```java
// common/event/OrderCreatedEvent.java
public record OrderCreatedEvent(
    Long orderId,
    List<OrderItemInfo> items,
    Long customerId,
    LocalDateTime createdAt
) {
    public record OrderItemInfo(String skuCode, int quantity) {}
}

// order/OrderServiceImpl.java — publish event, không biết ai sẽ xử lý
@Service
public class OrderServiceImpl implements OrderService {
    private final ApplicationEventPublisher eventPublisher;
    private final OrderRepository orderRepository;

    @Transactional
    public OrderResponse create(CreateOrderRequest request) {
        Order order = OrderMapper.toEntity(request);
        orderRepository.save(order);

        eventPublisher.publishEvent(new OrderCreatedEvent(
            order.getId(),
            request.items().stream()
                .map(i -> new OrderCreatedEvent.OrderItemInfo(i.skuCode(), i.quantity()))
                .toList(),
            request.customerId(),
            order.getCreatedAt()
        ));

        return OrderMapper.toResponse(order);
    }
}

// inventory/InventoryEventListener.java — xử lý riêng, không biết ai publish
@Component
public class InventoryEventListener {
    private final InventoryService inventoryService;

    @TransactionalEventListener(phase = AFTER_COMMIT)
    public void onOrderCreated(OrderCreatedEvent event) {
        event.items().forEach(item ->
            inventoryService.deduct(item.skuCode(), item.quantity())
        );
    }
}

// customer/LoyaltyEventListener.java — module khác cũng listen cùng event
@Component
public class LoyaltyEventListener {
    private final CustomerService customerService;

    @TransactionalEventListener(phase = AFTER_COMMIT)
    public void onOrderCreated(OrderCreatedEvent event) {
        customerService.addLoyaltyPoints(event.customerId(), event.orderId());
    }
}
```

**Tránh:**

- Dùng `@EventListener` cho side-effect cần đảm bảo consistency — dùng `@TransactionalEventListener(phase = AFTER_COMMIT)` để chỉ chạy khi transaction chính thành công.
- Publish event chứa Entity trực tiếp — dùng record/DTO riêng cho event, tránh lazy loading exception và coupling.
- Inject `InventoryService` + `CustomerService` + `AuditService` trực tiếp vào `OrderServiceImpl` — coupling chặt, khó test, thêm module mới phải sửa OrderService.

## 2. Specification — dynamic filter cho query phức tạp

Khi cần filter sản phẩm/đơn hàng theo nhiều điều kiện kết hợp (category + price range + stock status + search text).

```java
// product/ProductSpecification.java
public class ProductSpecification {

    public static Specification<Product> hasCategory(String categoryCode) {
        return (root, query, cb) ->
            categoryCode == null ? null : cb.equal(root.get("categoryCode"), categoryCode);
    }

    public static Specification<Product> nameLike(String keyword) {
        return (root, query, cb) ->
            keyword == null ? null : cb.like(cb.lower(root.get("name")),
                "%" + keyword.toLowerCase() + "%");
    }

    public static Specification<Product> priceBetween(BigDecimal min, BigDecimal max) {
        return (root, query, cb) -> {
            if (min == null && max == null) return null;
            if (min != null && max != null) return cb.between(root.get("basePrice"), min, max);
            if (min != null) return cb.greaterThanOrEqualTo(root.get("basePrice"), min);
            return cb.lessThanOrEqualTo(root.get("basePrice"), max);
        };
    }
}

// product/ProductRepository.java — kế thừa JpaSpecificationExecutor
public interface ProductRepository extends
        JpaRepository<Product, Long>,
        JpaSpecificationExecutor<Product> {
}

// product/ProductServiceImpl.java — kết hợp specs
@Service
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;

    public Page<ProductResponse> search(ProductSearchRequest request, Pageable pageable) {
        Specification<Product> spec = Specification
            .where(ProductSpecification.hasCategory(request.category()))
            .and(ProductSpecification.nameLike(request.q()))
            .and(ProductSpecification.priceBetween(request.minPrice(), request.maxPrice()));

        return productRepository.findAll(spec, pageable)
            .map(ProductMapper::toResponse);
    }
}
```

**Tránh:**

- Viết nhiều method `findByXAndYAndZ` trong Repository cho mỗi tổ hợp filter — bùng nổ số method, không compose được.
- Specification trả `cb.conjunction()` thay vì `null` khi param rỗng — `null` tự bị bỏ qua bởi `Specification.where()`, sạch hơn.
- Dùng Specification cho query đơn giản (findById, findByCode) — chỉ cần khi có 3+ filter kết hợp.

## 3. Builder — tạo entity phức tạp có nhiều fields

Khi entity có nhiều fields và một số optional (Order với items, discount, note, payment method).

```java
// order/Order.java — static builder method thay vì constructor dài
@Entity
@Table(name = "orders")
public class Order extends BaseEntity {
    private Long customerId;
    private String orderNumber;
    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal tax;
    private BigDecimal total;
    private String note;
    private OrderStatus status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    // JPA cần no-arg constructor
    protected Order() {}

    // Builder pattern — không dùng Lombok @Builder
    public static OrderBuilder builder() { return new OrderBuilder(); }

    public static class OrderBuilder {
        private final Order order = new Order();

        public OrderBuilder customerId(Long customerId) {
            order.customerId = customerId;
            return this;
        }
        public OrderBuilder orderNumber(String orderNumber) {
            order.orderNumber = orderNumber;
            return this;
        }
        public OrderBuilder note(String note) {
            order.note = note;
            return this;
        }
        public OrderBuilder item(String skuCode, int quantity, BigDecimal unitPrice) {
            var item = new OrderItem();
            item.setSkuCode(skuCode);
            item.setQuantity(quantity);
            item.setUnitPrice(unitPrice);
            item.setOrder(order);
            order.items.add(item);
            return this;
        }

        public Order build() {
            order.status = OrderStatus.PENDING;
            order.subtotal = order.items.stream()
                .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            order.tax = order.subtotal.multiply(new BigDecimal("0.10"));
            order.discount = BigDecimal.ZERO;
            order.total = order.subtotal.add(order.tax).subtract(order.discount);
            return order;
        }
    }
}

// Sử dụng — rõ ràng, từng bước
Order order = Order.builder()
    .customerId(request.customerId())
    .orderNumber(generateOrderNumber())
    .note(request.note())
    .item("SKU-001", 2, new BigDecimal("150000"))
    .item("SKU-002", 1, new BigDecimal("89000"))
    .build();
```

**Tránh:**

- Builder cho entity đơn giản (Product chỉ có name + categoryCode) — constructor hoặc setter đủ rồi.
- Tính toán business logic phức tạp trong `build()` — giữ builder lo assemble, service lo validate và tính toán.
- Dùng Lombok `@Builder` — vi phạm rule "không dùng Lombok", và ẩn logic khởi tạo.

## Patterns bổ sung khi cần

Chỉ thêm khi gặp use case thực tế, không thêm sớm.

## 4. Factory — tạo đối tượng khác loại cùng interface

**Khi nào:** Giai đoạn 2+ — khi có nhiều loại đơn hàng (POS sale, online order, return/refund) và mỗi loại có logic khởi tạo khác nhau.

**Dấu hiệu cần thêm:** xuất hiện `if/switch` trên loại đơn hàng trong service để quyết định cách tạo — đó là lúc tách thành Factory.

```java
// order/OrderType.java
public enum OrderType { POS_SALE, ONLINE, RETURN }

// order/factory/OrderFactory.java
public interface OrderFactory {
    Order create(CreateOrderRequest request);
    OrderType supports();
}

// order/factory/PosSaleOrderFactory.java — đơn bán tại quầy
@Component
public class PosSaleOrderFactory implements OrderFactory {

    @Override
    public Order create(CreateOrderRequest request) {
        return Order.builder()
            .customerId(request.customerId())
            .orderNumber("POS-" + generateSequence())
            .build();
    }

    @Override
    public OrderType supports() { return OrderType.POS_SALE; }
}

// order/factory/ReturnOrderFactory.java — đơn trả hàng
@Component
public class ReturnOrderFactory implements OrderFactory {

    @Override
    public Order create(CreateOrderRequest request) {
        // Return order gắn với đơn gốc, số tiền âm
        return Order.builder()
            .customerId(request.customerId())
            .orderNumber("RET-" + generateSequence())
            .note("Return for order: " + request.originalOrderId())
            .build();
    }

    @Override
    public OrderType supports() { return OrderType.RETURN; }
}

// order/factory/OrderFactoryRegistry.java — Spring tự collect tất cả factories
@Component
public class OrderFactoryRegistry {
    private final Map<OrderType, OrderFactory> factories;

    public OrderFactoryRegistry(List<OrderFactory> factoryList) {
        this.factories = factoryList.stream()
            .collect(Collectors.toMap(OrderFactory::supports, f -> f));
    }

    public Order create(OrderType type, CreateOrderRequest request) {
        OrderFactory factory = factories.get(type);
        if (factory == null) throw new IllegalArgumentException("No factory for: " + type);
        return factory.create(request);
    }
}

// Sử dụng trong service
@Service
public class OrderServiceImpl implements OrderService {
    private final OrderFactoryRegistry factoryRegistry;

    @Transactional
    public OrderResponse create(OrderType type, CreateOrderRequest request) {
        Order order = factoryRegistry.create(type, request);
        // validate, save, publish event...
    }
}
```

**Tránh:**

- Factory cho 1 loại duy nhất — constructor hoặc Builder đủ rồi. Chỉ cần Factory khi có 2+ loại thật sự khác logic.
- Factory chứa business logic (validate tồn kho, tính giá) — Factory chỉ lo khởi tạo, service lo nghiệp vụ.
- Tạo Factory bằng `switch/case` trong 1 class — dùng registry pattern để Spring tự inject, thêm loại mới chỉ cần tạo class mới.

## 5. Decorator — pipeline tính giá theo chuỗi

**Khi nào:** Giai đoạn 2+ — khi tính giá bán không còn đơn giản (giá gốc × số lượng), mà cần áp dụng nhiều bước: khuyến mãi → loyalty discount → thuế → phí vận chuyển.

**Dấu hiệu cần thêm:** method `calculateTotal()` ngày càng dài, thêm if/else cho từng loại discount — đó là lúc tách thành pipeline.

```java
// order/pricing/PriceCalculator.java
public interface PriceCalculator {
    BigDecimal calculate(Order order, BigDecimal currentPrice);
    int order(); // thứ tự chạy
}

// order/pricing/PromotionCalculator.java — bước 1: áp khuyến mãi
@Component
public class PromotionCalculator implements PriceCalculator {
    private final PromotionService promotionService;

    @Override
    public BigDecimal calculate(Order order, BigDecimal currentPrice) {
        // Tìm promotion đang active cho sản phẩm trong đơn
        BigDecimal discount = promotionService.calculateDiscount(order);
        return currentPrice.subtract(discount);
    }

    @Override
    public int order() { return 1; }
}

// order/pricing/LoyaltyDiscountCalculator.java — bước 2: giảm giá loyalty
@Component
public class LoyaltyDiscountCalculator implements PriceCalculator {
    private final CustomerService customerService;

    @Override
    public BigDecimal calculate(Order order, BigDecimal currentPrice) {
        if (order.getCustomerId() == null) return currentPrice;
        BigDecimal loyaltyDiscount = customerService.getLoyaltyDiscount(order.getCustomerId());
        return currentPrice.multiply(BigDecimal.ONE.subtract(loyaltyDiscount));
    }

    @Override
    public int order() { return 2; }
}

// order/pricing/TaxCalculator.java — bước 3: tính thuế
@Component
public class TaxCalculator implements PriceCalculator {
    private static final BigDecimal TAX_RATE = new BigDecimal("0.10");

    @Override
    public BigDecimal calculate(Order order, BigDecimal currentPrice) {
        return currentPrice.add(currentPrice.multiply(TAX_RATE));
    }

    @Override
    public int order() { return 3; }
}

// order/pricing/PricingPipeline.java — chạy pipeline theo thứ tự
@Component
public class PricingPipeline {
    private final List<PriceCalculator> calculators;

    public PricingPipeline(List<PriceCalculator> calculators) {
        this.calculators = calculators.stream()
            .sorted(Comparator.comparingInt(PriceCalculator::order))
            .toList();
    }

    public BigDecimal calculate(Order order) {
        BigDecimal price = order.getSubtotal();
        for (PriceCalculator calc : calculators) {
            price = calc.calculate(order, price);
        }
        return price;
    }
}
```

**Tránh:**

- Decorator cho flow tính giá đơn giản (chỉ subtotal + tax) — viết thẳng trong service.
- Decorator phụ thuộc lẫn nhau (loyalty cần biết promotion đã giảm bao nhiêu) — giữ mỗi bước độc lập, nhận `currentPrice` và trả giá mới.
- Thay đổi thứ tự chạy runtime bằng config phức tạp — `order()` cố định trong code đủ cho retail.

## 6. Strategy — nhiều cách xử lý cùng loại nghiệp vụ

**Khi nào:** Giai đoạn 2+ — khi hỗ trợ nhiều phương thức thanh toán (tiền mặt, thẻ, ví điện tử) hoặc nhiều cách tính giá vốn (FIFO, LIFO, weighted average).

**Dấu hiệu cần thêm:** `if (paymentMethod == CASH) ... else if (paymentMethod == CARD) ...` trong 1 method — đó là lúc tách Strategy.

```java
// order/payment/PaymentStrategy.java
public interface PaymentStrategy {
    PaymentResult process(Order order, PaymentRequest request);
    PaymentMethod supports();
}

// order/payment/CashPaymentStrategy.java
@Component
public class CashPaymentStrategy implements PaymentStrategy {

    @Override
    public PaymentResult process(Order order, PaymentRequest request) {
        BigDecimal change = request.amountPaid().subtract(order.getTotal());
        return new PaymentResult(true, change, "Tiền mặt — thối " + change);
    }

    @Override
    public PaymentMethod supports() { return PaymentMethod.CASH; }
}

// order/payment/CardPaymentStrategy.java
@Component
public class CardPaymentStrategy implements PaymentStrategy {
    private final PaymentGateway paymentGateway;

    @Override
    public PaymentResult process(Order order, PaymentRequest request) {
        // Gọi payment gateway bên ngoài
        GatewayResponse response = paymentGateway.charge(
            request.cardToken(), order.getTotal()
        );
        return new PaymentResult(
            response.isSuccess(), BigDecimal.ZERO, response.transactionId()
        );
    }

    @Override
    public PaymentMethod supports() { return PaymentMethod.CARD; }
}

// order/payment/PaymentService.java — chọn strategy theo method
@Service
public class PaymentService {
    private final Map<PaymentMethod, PaymentStrategy> strategies;

    public PaymentService(List<PaymentStrategy> strategyList) {
        this.strategies = strategyList.stream()
            .collect(Collectors.toMap(PaymentStrategy::supports, s -> s));
    }

    public PaymentResult pay(Order order, PaymentMethod method, PaymentRequest request) {
        PaymentStrategy strategy = strategies.get(method);
        if (strategy == null) throw new IllegalArgumentException("Unsupported: " + method);
        return strategy.process(order, request);
    }
}
```

**Tránh:**

- Strategy cho 1 implementation duy nhất — viết thẳng trong service, thêm interface khi có cái thứ 2.
- Strategy chứa state mutable — giữ stateless, nhận input trả output.
- Nhầm Strategy với Factory: Strategy chọn **cách xử lý**, Factory chọn **cách tạo đối tượng**.

## 7. CQRS — tách read model cho báo cáo phức tạp

**Khi nào:** Giai đoạn 3 — khi báo cáo doanh thu, lãi lỗ cần join nhiều bảng và tính toán phức tạp mà entity model không phục vụ tốt.

**Dấu hiệu cần thêm:** query báo cáo chậm vì join 5+ bảng, hoặc response DTO của report khác hoàn toàn với entity model — đó là lúc tách read model riêng.

```java
// report/dto/DailySalesReport.java — read model, không phải entity
public record DailySalesReport(
    LocalDate date,
    long totalOrders,
    BigDecimal revenue,
    BigDecimal costOfGoods,
    BigDecimal grossProfit,
    BigDecimal grossMargin,
    List<TopProductItem> topProducts
) {
    public record TopProductItem(String productName, long quantitySold, BigDecimal revenue) {}
}

// report/ReportRepository.java — query chuyên biệt, không dùng JpaRepository
@Repository
public class ReportRepository {
    private final JdbcTemplate jdbc;

    public DailySalesReport getDailySales(LocalDate date) {
        // Native SQL tối ưu cho report — join orders + order_items + products
        var summary = jdbc.queryForObject("""
            SELECT COUNT(DISTINCT o.id) AS total_orders,
                   COALESCE(SUM(oi.unit_price * oi.quantity), 0) AS revenue,
                   COALESCE(SUM(oi.cost_price * oi.quantity), 0) AS cogs
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.id
            WHERE o.created_at::date = ? AND o.status = 'COMPLETED'
            """, date, (rs, i) -> Map.of(
                "totalOrders", rs.getLong("total_orders"),
                "revenue", rs.getBigDecimal("revenue"),
                "cogs", rs.getBigDecimal("cogs")
            ));

        var topProducts = jdbc.query("""
            SELECT p.name, SUM(oi.quantity) AS qty, SUM(oi.unit_price * oi.quantity) AS rev
            FROM order_items oi
            JOIN products p ON p.id = oi.product_id
            JOIN orders o ON o.id = oi.order_id
            WHERE o.created_at::date = ? AND o.status = 'COMPLETED'
            GROUP BY p.name ORDER BY rev DESC LIMIT 5
            """, date, (rs, i) -> new DailySalesReport.TopProductItem(
                rs.getString("name"), rs.getLong("qty"), rs.getBigDecimal("rev")
            ));

        BigDecimal revenue = (BigDecimal) summary.get("revenue");
        BigDecimal cogs = (BigDecimal) summary.get("cogs");
        BigDecimal grossProfit = revenue.subtract(cogs);
        BigDecimal grossMargin = revenue.signum() == 0
            ? BigDecimal.ZERO
            : grossProfit.divide(revenue, 4, RoundingMode.HALF_UP);

        return new DailySalesReport(
            date, (long) summary.get("totalOrders"),
            revenue, cogs, grossProfit, grossMargin, topProducts
        );
    }
}

// report/ReportController.java
@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ReportRepository reportRepository;

    @GetMapping("/daily-sales")
    public DailySalesReport dailySales(@RequestParam LocalDate date) {
        return reportRepository.getDailySales(date);
    }
}
```

**Tránh:**

- CQRS cho CRUD đơn giản — chỉ dùng khi read model khác biệt rõ ràng với write model.
- Tạo database riêng cho read (event sourcing) — ở quy mô retail, `JdbcTemplate` + native SQL query trên cùng DB là đủ.
- Dùng JPA entity để map report query — report DTO là record riêng, không phải entity.

## 8. Template Method — flow chung cho nhiều service

**Khi nào:** Giai đoạn 2+ — khi nhiều nghiệp vụ import có flow giống nhau: validate file → parse rows → validate từng row → save → trả kết quả.

**Dấu hiệu cần thêm:** 2-3 service (import sản phẩm, import tồn kho, import khách hàng) copy-paste cùng flow xử lý, chỉ khác phần parse và save.

```java
// common/imports/AbstractImportService.java
public abstract class AbstractImportService<T> {

    // Template method — flow cố định, không override
    public final ImportResult importFile(MultipartFile file) {
        validate(file);
        List<T> rows = parse(file);

        int success = 0;
        List<ImportError> errors = new ArrayList<>();

        for (int i = 0; i < rows.size(); i++) {
            try {
                validateRow(rows.get(i), i);
                saveRow(rows.get(i));
                success++;
            } catch (Exception e) {
                errors.add(new ImportError(i + 1, e.getMessage()));
            }
        }

        return new ImportResult(rows.size(), success, errors);
    }

    // Các bước con — subclass implement
    protected void validate(MultipartFile file) {
        if (file.isEmpty()) throw new IllegalArgumentException("File rỗng");
        // Subclass có thể override để check thêm (file type, size)
    }

    protected abstract List<T> parse(MultipartFile file);
    protected abstract void validateRow(T row, int index);
    protected abstract void saveRow(T row);
}

// product/ProductImportService.java
@Service
public class ProductImportService extends AbstractImportService<CreateProductRequest> {
    private final ProductService productService;

    @Override
    protected List<CreateProductRequest> parse(MultipartFile file) {
        // Parse CSV → List<CreateProductRequest>
        return CsvParser.parse(file, CreateProductRequest.class);
    }

    @Override
    protected void validateRow(CreateProductRequest row, int index) {
        if (row.name() == null || row.name().isBlank())
            throw new IllegalArgumentException("Tên sản phẩm trống");
    }

    @Override
    protected void saveRow(CreateProductRequest row) {
        productService.create(row);
    }
}

// inventory/InventoryImportService.java — cùng flow, khác parse + save
@Service
public class InventoryImportService extends AbstractImportService<AdjustInventoryRequest> {
    private final InventoryService inventoryService;

    @Override
    protected List<AdjustInventoryRequest> parse(MultipartFile file) {
        return CsvParser.parse(file, AdjustInventoryRequest.class);
    }

    @Override
    protected void validateRow(AdjustInventoryRequest row, int index) {
        if (row.quantity() <= 0) throw new IllegalArgumentException("Số lượng phải > 0");
    }

    @Override
    protected void saveRow(AdjustInventoryRequest row) {
        inventoryService.adjust(row);
    }
}
```

**Tránh:**

- Template Method cho 1 service duy nhất — viết thẳng flow trong service, tách khi có cái thứ 2.
- Abstract class có quá nhiều abstract methods (> 5) — tách thành Strategy hoặc composition thay vì inheritance.
- Override template method (`importFile`) trong subclass — đánh dấu `final` để giữ flow nhất quán.

# Spring Boot Conventions

## Stack

- Java 21, Spring Boot 3.2+
- Maven
- Spring Data JPA + Hibernate
- Flyway (database migration)
- Spring Security + JWT
- Redis (cache + session)
- JUnit 5 + Mockito (unit test), Testcontainers (integration test)

## Project structure — package-by-feature

```text
backend/src/main/java/com/retail/
├── RetailApplication.java
├── common/
│   ├── BaseEntity.java            # id, createdAt, updatedAt
│   ├── exception/
│   │   ├── ResourceNotFoundException.java
│   │   └── GlobalExceptionHandler.java
│   └── config/
│       ├── SecurityConfig.java
│       └── CorsConfig.java
├── product/
│   ├── Product.java               # Entity
│   ├── Sku.java                   # Entity
│   ├── ProductRepository.java
│   ├── ProductService.java        # Interface
│   ├── ProductServiceImpl.java    # Implementation
│   ├── ProductController.java
│   ├── dto/
│   │   ├── CreateProductRequest.java
│   │   ├── UpdateProductRequest.java
│   │   └── ProductResponse.java
│   └── ProductMapper.java         # Entity ↔ DTO
├── inventory/
├── order/
├── customer/
└── report/
```

Mỗi module là 1 package độc lập, chứa đủ: entity, repository, service, controller, dto.

## Naming

| Thứ | Convention | Ví dụ |
| --- | --- | --- |
| Entity | Noun, singular | `Product`, `OrderItem` |
| Repository | Entity + Repository | `ProductRepository` |
| Service | Entity + Service (interface) | `ProductService` |
| Service impl | Entity + ServiceImpl | `ProductServiceImpl` |
| Controller | Entity + Controller | `ProductController` |
| DTO request | Action + Entity + Request | `CreateProductRequest` |
| DTO response | Entity + Response | `ProductResponse` |
| Mapper | Entity + Mapper | `ProductMapper` |
| Table | snake_case, plural | `products`, `order_items` |
| Column | snake_case | `created_at`, `unit_price` |
| REST endpoint | plural noun, kebab-case | `/api/products`, `/api/order-items` |

## Rules

### Entity + DTO

- **DTO tách khỏi Entity.** Controller nhận/trả DTO. Không bao giờ trả Entity qua API.
- **DTO dùng Java `record`** (immutable, ít boilerplate):

```java
public record CreateProductRequest(
    @NotBlank String name,
    @NotBlank String categoryCode,
    List<CreateSkuRequest> skus
) {}

public record ProductResponse(
    Long id,
    String name,
    String categoryCode,
    List<SkuResponse> skus,
    LocalDateTime createdAt
) {}
```

- Entity viết class thường (cần mutable cho JPA).

### Module communication

- Modules giao tiếp qua **interface**, không import internal class:

```java
// product/ProductService.java (interface)
public interface ProductService {
    ProductResponse getById(Long id);
    ProductResponse getBySkuCode(String skuCode);
}

// order/OrderServiceImpl.java — inject interface, không biết impl
@Service
public class OrderServiceImpl implements OrderService {
    private final ProductService productService;
}
```

### Database migration

- **Flyway** — mỗi migration 1 file: `V001__create_products.sql`, `V002__create_inventories.sql`.
- Không dùng Hibernate auto DDL (`spring.jpa.hibernate.ddl-auto=none` ở production, `validate` ở dev).

### Validation

- `jakarta.validation` trên DTO: `@NotBlank`, `@Positive`, `@Size`.
- Business rule validation ở service layer (ví dụ: tồn kho đủ không, SKU trùng không).

### Exception handling

- `@RestControllerAdvice` với `GlobalExceptionHandler`.
- Error response thống nhất:

```java
public record ErrorResponse(String error, String message, int status) {}
```

### Testing

- **Unit test:** JUnit 5 + Mockito — test service logic, mock repository.
- **Integration test:** Testcontainers — PostgreSQL container thật, test repository + full flow.
- Không mock database trong integration test.

### Pagination

- Controller trả `Page<T>` của Spring Data, Jackson serialize khớp shared contract (`content`, `page`, `size`, `totalElements`):

```java
@GetMapping("/api/products")
public Page<ProductResponse> list(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
    return productService.list(PageRequest.of(page, size));
}
```

- FE gửi `?page=0&size=20`, Spring trả `Page<T>` — không cần wrapper thủ công.

### Mapper

- **Viết tay**, không dùng MapStruct hay ModelMapper — project đủ nhỏ, record + static method rõ ràng hơn:

```java
public class ProductMapper {
    public static ProductResponse toResponse(Product entity) {
        return new ProductResponse(
            entity.getId(), entity.getName(), entity.getCategoryCode(),
            entity.getSkus().stream().map(SkuMapper::toResponse).toList(),
            entity.getCreatedAt()
        );
    }

    public static Product toEntity(CreateProductRequest dto) {
        var product = new Product();
        product.setName(dto.name());
        product.setCategoryCode(dto.categoryCode());
        return product;
    }
}
```

### REST conventions

- `GET /api/products` — list (paginated)
- `GET /api/products/{id}` — get by id
- `POST /api/products` — create
- `PUT /api/products/{id}` — update
- `DELETE /api/products/{id}` — delete
- Nested: `GET /api/products/{id}/skus` — list SKUs of a product

## Không dùng

- Lombok — dùng record cho DTO, Entity viết tay
- MyBatis — JPA đủ cho bài toán này
- `spring-boot-starter-data-rest` — auto-expose quá nhiều, FDE cần kiểm soát API
- Hibernate auto DDL ở production

## Code mẫu

Chưa có file tương tự trong `backend/src/` thì đọc đúng mục cần trong `patterns.md` (`grep -n '^## '` để tìm): patterns đang dùng, Domain Event, Specification, Builder, Factory, Decorator, Strategy, CQRS, Template Method.

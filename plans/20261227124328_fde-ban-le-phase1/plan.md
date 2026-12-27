---
id: "20261227124328"
title: "FDE Retail — Phase 1: Nền tảng Docker + Product CRUD"
source: "20261226165307"
approach: "Docker Compose gom 4 services, Spring Boot modular monolith, Next.js thin client, Product CRUD là module đầu tiên"
level: simple
status: active
---
# Plan: FDE Retail — Phase 1: Nền tảng Docker + Product CRUD

## Goal

Chạy được `docker compose up` → mở `localhost:3000` thấy danh sách sản phẩm từ API Spring Boot. Đây là nền tảng để xây tiếp Inventory, Order, Customer ở các phase sau.

## Approach

Theo Recommended của brainstorm: Docker Compose + Product CRUD foundation. Bắt đầu từ backend (schema + API) rồi mới frontend (UI gọi API). Mỗi phase kết thúc bằng thứ chạy và kiểm tra được.

Conventions tuân theo skill `/co-conventions` — Spring Boot: modular monolith, record DTO, manual mapper, không Lombok; Next.js: thin client (chỉ UI + API calls), React Query, shadcn/ui.

## Assumptions

- **Maven** cho build tool (không Gradle) — nếu đổi: sửa `pom.xml` thành `build.gradle.kts`, Dockerfile dùng `gradlew`
- **Flyway** cho DB migration — nếu đổi sang Liquibase: thay dependency và format migration file
- **shadcn/ui** cho UI kit (theo CLAUDE.md § Architecture) — nếu đổi sang Ant Design: đổi dependencies và import
- **Chưa có auth ở Phase 1** — API public, auth thêm ở Phase 2 cùng POS
- **Single location** cho inventory — multi-location thêm ở Phase 2+

## Scope

- **Làm:** Docker Compose 4 services, Spring Boot skeleton (modular monolith), Flyway migration, Product + SKU CRUD API, Next.js skeleton, trang admin quản lý sản phẩm
- **Để sau:** Auth/JWT, POS, Order, Inventory, Customer, Report, Nginx reverse proxy, production deploy

## Phases

### Phase 1: Docker + Backend skeleton — API /health trả OK

| Task | Cỡ | Mô tả | Spec |
|------|----|-------|------|
| T1.1 | M | Docker Compose + PostgreSQL + Redis | [specs/T1.1_docker-compose.md](specs/T1.1_docker-compose.md) |
| T1.2 | M | Spring Boot skeleton + modular monolith structure | [specs/T1.2_springboot-skeleton.md](specs/T1.2_springboot-skeleton.md) |
| T1.3 | S | Flyway migration — bảng products + skus | [specs/T1.3_flyway-migration.md](specs/T1.3_flyway-migration.md) |

### Phase 2: Product CRUD API — CRUD hoạt động qua Postman/curl

| Task | Cỡ | Mô tả | Spec |
|------|----|-------|------|
| T2.1 | M | Product module: Entity, Repository, Service, DTO, Mapper | [specs/T2.1_product-module.md](specs/T2.1_product-module.md) |
| T2.2 | M | ProductController — REST API CRUD + pagination | [specs/T2.2_product-api.md](specs/T2.2_product-api.md) |
| T2.3 | S | Global exception handler + error format chuẩn | [specs/T2.3_error-handler.md](specs/T2.3_error-handler.md) |

### Phase 3: Frontend — Trang admin hiển thị + thêm sản phẩm

| Task | Cỡ | Mô tả | Spec |
|------|----|-------|------|
| T3.1 | M | Next.js skeleton + Docker + API client setup | [specs/T3.1_nextjs-skeleton.md](specs/T3.1_nextjs-skeleton.md) |
| T3.2 | M | Trang danh sách sản phẩm (table + pagination) | [specs/T3.2_product-list-page.md](specs/T3.2_product-list-page.md) |
| T3.3 | M | Form thêm/sửa sản phẩm + SKU | [specs/T3.3_product-form.md](specs/T3.3_product-form.md) |

## Risks & Checks

- **Docker build chậm lần đầu** → cache layer (COPY pom.xml trước, RUN mvn dependency:go-offline)
- **CORS giữa Next.js :3000 ↔ Spring Boot :8080** → config WebMvcConfigurer cho dev origins
- **Flyway migration conflict khi nhiều người** → convention: prefix timestamp, không sửa migration đã chạy

## Done when

- `docker compose up` khởi động 4 services không lỗi
- `curl localhost:8080/api/products` trả JSON paginated (có thể rỗng)
- `localhost:3000` hiển thị trang danh sách sản phẩm
- Thêm sản phẩm qua form → reload trang thấy sản phẩm mới
- Xóa sản phẩm → reload trang không còn

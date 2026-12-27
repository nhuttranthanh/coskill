---
id: "20261226165307"
slug: fde-nextjs-springboot
title: "FDE bán lẻ — Next.js + Spring Boot + Docker"
request: "tech stack Next.js cho FE, Java Spring Boot cho BE, dùng Docker"
level: simple
status: planned
refines: "20261226145756"
---

# FDE bán lẻ — Next.js + Spring Boot + Docker

## Kiến trúc tổng quan

```text
┌─────────────────────────────────────────────────┐
│                   Nginx (reverse proxy + SSL)    │
│                   :80 / :443                     │
├────────────────────┬────────────────────────────┤
│                    │                             │
│   Next.js :3000    │   Spring Boot :8080         │
│   (SSR + React)    │   (REST API)                │
│                    │                             │
│   - Giao diện POS  │   - Product / SKU API       │
│   - Admin dashboard│   - Inventory API           │
│   - Báo cáo UI     │   - Order / Sales API       │
│                    │   - Customer / Loyalty API   │
│                    │   - Report API               │
├────────────────────┴────────────────────────────┤
│                                                  │
│   PostgreSQL :5432          Redis :6379           │
│   (data chính)              (cache + session)     │
│                                                  │
└──────────────────────────────────────────────────┘
```

## Docker Compose setup

```yaml
services:
  # === Frontend ===
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8080/api
    depends_on:
      - backend

  # === Backend ===
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/retail
      - SPRING_DATASOURCE_USERNAME=retailuser
      - SPRING_DATASOURCE_PASSWORD=retailpass
      - SPRING_DATA_REDIS_HOST=redis
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  # === Database ===
  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=retail
      - POSTGRES_USER=retailuser
      - POSTGRES_PASSWORD=retailpass
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U retailuser -d retail"]
      interval: 5s
      timeout: 3s
      retries: 5

  # === Cache ===
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  pgdata:
```

## Cấu trúc project

```text
retail-pos/
├── docker-compose.yml
├── docker-compose.prod.yml
├── frontend/                  # Next.js
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── app/               # App Router (Next.js 14+)
│   │   │   ├── (pos)/         # Giao diện POS (quét barcode, thanh toán)
│   │   │   ├── (admin)/       # Admin (quản lý sản phẩm, tồn kho, báo cáo)
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   └── lib/
│   │       └── api.ts         # Axios/fetch wrapper gọi Spring Boot API
│   └── next.config.js
└── backend/                   # Spring Boot
    ├── Dockerfile
    ├── pom.xml                # hoặc build.gradle
    └── src/main/java/
        └── com/retail/
            ├── RetailApplication.java
            ├── product/       # Product + SKU (entity, repo, service, controller)
            ├── inventory/     # Tồn kho per-location
            ├── order/         # Đơn bán + đơn nhập
            ├── customer/      # Khách hàng + loyalty
            └── report/        # Báo cáo doanh thu, lãi lỗ
```

## Dockerfile cho từng service

### Frontend (Next.js)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

### Backend (Spring Boot)

```dockerfile
FROM eclipse-temurin:21-jdk AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN ./mvnw package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

## Giao tiếp giữa Next.js và Spring Boot

| Vấn đề | Giải pháp |
| --- | --- |
| FE gọi BE như thế nào? | Next.js dùng `fetch` hoặc Axios gọi REST API của Spring Boot (`/api/products`, `/api/orders`, ...) |
| CORS | Spring Boot config `@CrossOrigin` hoặc global CORS filter cho `localhost:3000` (dev) và domain thật (prod) |
| Auth | Spring Security + JWT — login trả token, FE lưu token, gửi kèm mỗi request |
| SSR data fetching | Next.js Server Components gọi API trực tiếp từ server-side (không qua browser) — nhanh hơn, không cần CORS |
| Real-time (nếu cần) | WebSocket từ Spring Boot → Next.js (ví dụ: cập nhật tồn kho real-time khi có đơn mới) |

## Scenarios — Cách phát triển từng giai đoạn

### Giai đoạn 1: Nền tảng (2–3 tuần)

Mục tiêu: chạy được Docker Compose, có 1 API + 1 trang hoạt động.

- Spring Boot: `ProductController` CRUD — tạo/sửa/xoá sản phẩm + SKU.
- Next.js: trang admin liệt kê sản phẩm, form thêm sản phẩm.
- Database: bảng `products`, `skus` với Flyway migration.
- Chạy: `docker compose up` → mở `localhost:3000` thấy danh sách sản phẩm.

### Giai đoạn 2: POS cơ bản (2–3 tuần)

Mục tiêu: bán được hàng, trừ tồn kho.

- Spring Boot: `OrderController` — tạo đơn bán, trừ inventory, tính tổng tiền.
- Spring Boot: `InventoryService` — nhập hàng (PO), xuất hàng (khi bán), kiểm tra tồn.
- Next.js: trang POS — tìm sản phẩm (barcode/tên), thêm vào giỏ, thanh toán.
- Kết quả: demo được flow bán hàng hoàn chỉnh cho khách.

### Giai đoạn 3: Báo cáo + Khách hàng (2–3 tuần)

Mục tiêu: khách thấy giá trị — biết doanh thu, lãi lỗ, và quản lý khách quen.

- Spring Boot: `ReportService` — doanh thu theo ngày/tuần/tháng, top sản phẩm, lãi gộp.
- Spring Boot: `CustomerController` — CRUD khách hàng, lịch sử mua, tích điểm cơ bản.
- Next.js: dashboard báo cáo (chart đơn giản), trang quản lý khách hàng.

### Giai đoạn 4: Deploy + Go-live

- `docker-compose.prod.yml` với Nginx SSL.
- Deploy lên VPS (DigitalOcean/Linode $12–24/tháng cho cả FE + BE + DB).
- Backup database tự động (pg_dump cron job).

## Recommended Approach

Stack **Next.js + Spring Boot + PostgreSQL + Redis + Docker** là lựa chọn vững chắc cho FDE bán lẻ:

- **Spring Boot** mạnh về business logic phức tạp (tính giá vốn FIFO, inventory locking, loyalty rules) — Java ecosystem có nhiều thư viện cho enterprise.
- **Next.js** mạnh về UI nhanh — SSR cho admin/báo cáo, CSR cho POS (cần tương tác nhanh).
- **Docker Compose** gom cả 4 services thành 1 lệnh — dev, demo, deploy đều dùng được.

Bắt đầu từ **Giai đoạn 1**: setup Docker Compose + Product CRUD. Khi chạy được `docker compose up` và thấy danh sách sản phẩm trên `localhost:3000` — bạn đã có nền tảng để xây tiếp mọi thứ.

Bạn muốn chuyển sang planning để tạo plan chi tiết cho Giai đoạn 1, hay tiếp tục brainstorm thêm khía cạnh nào?

---
id: "20261226145756"
slug: fde-docker-ban-le
title: "FDE dùng Docker cho dự án bán lẻ — từ dev đến deploy"
request: "dùng Docker làm giải pháp phát triển và triển khai"
level: simple
status: superseded
refines: "20261226145325"
---

# FDE dùng Docker cho dự án bán lẻ — từ dev đến deploy

## Vì sao Docker phù hợp với FDE

FDE thường phải:

- Demo cho khách trên nhiều máy khác nhau → Docker đảm bảo "chạy được trên máy tôi" = chạy được mọi nơi.
- Bàn giao cho team khách maintain → `docker compose up` đơn giản hơn hướng dẫn cài 5 thứ.
- Deploy nhanh khi khách confirm → push image lên registry, pull về server, chạy.

## Scenarios

### 1. Docker Compose cho local dev — Bước đầu tiên

Chỉ cần 1 file `docker-compose.yml` là có đủ môi trường:

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/retail
    depends_on:
      - db
      - redis

  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=retail
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  pgdata:
```

**Chạy:** `docker compose up -d` → app ở `localhost:3000`, database + cache sẵn sàng.

**Lợi ích:**

- Thêm dev mới vào dự án: clone repo → `docker compose up` → xong. Không cần cài PostgreSQL, Redis, đúng version Node.
- Database data giữ trong volume — tắt container không mất data.
- Muốn reset sạch: `docker compose down -v` → bắt đầu lại từ đầu.

### 2. Demo cho khách — Tunnel hoặc deploy nhanh

**Cách A: Tunnel (miễn phí, tạm thời)**

```bash
# Chạy app local
docker compose up -d
# Expose ra internet
ngrok http 3000
```

Khách mở link ngrok là thấy app — không cần server. Phù hợp giai đoạn discovery, demo prototype.

**Cách B: Deploy lên VPS nhanh**

```bash
# Trên VPS (DigitalOcean, Linode, ~$6–12/tháng)
git clone <repo>
docker compose -f docker-compose.prod.yml up -d
```

Cùng file compose, chỉ đổi biến môi trường (domain, password mạnh hơn, SSL). Khách có link chính thức để dùng thử.

### 3. Production — Khi khách confirm triển khai

```text
Local dev                    Staging/Production
┌─────────────┐              ┌──────────────────────┐
│ docker       │   push      │  VPS / Cloud          │
│ compose up   │ ──image──→  │  docker compose up    │
│ (dev mode)   │             │  (prod mode + SSL)    │
└─────────────┘              └──────────────────────┘
```

**Flow triển khai:**

1. Build image: `docker build -t retail-app:v1 .`
2. Push lên registry: Docker Hub (miễn phí cho public) hoặc GitHub Container Registry (miễn phí cho private).
3. Trên server: `docker compose pull && docker compose up -d` → app mới chạy, database giữ nguyên.

**File `docker-compose.prod.yml` khác gì dev:**

- Không expose port database ra ngoài (chỉ app mới kết nối được).
- Thêm Nginx reverse proxy + Let's Encrypt SSL.
- Restart policy: `restart: unless-stopped` — container tự bật lại nếu crash.
- Log driver: ghi log ra file hoặc gửi về logging service.

## Những thứ cần học về Docker cho FDE bán lẻ

| Thứ tự | Chủ đề | Vì sao cần |
| --- | --- | --- |
| 1 | `Dockerfile` + `docker-compose.yml` | Đóng gói app + database + cache thành 1 bộ |
| 2 | Volume và network | Data không mất khi restart; các container nói chuyện với nhau |
| 3 | Multi-stage build | Image nhỏ hơn (build stage tách khỏi runtime stage) → deploy nhanh hơn |
| 4 | Environment variables | Cùng image, khác config cho dev/staging/prod |
| 5 | Docker registry | Push/pull image — cần cho deploy lên server |
| 6 | Health check + restart policy | App tự phục hồi khi gặp lỗi — quan trọng khi khách dùng thật |

## Recommended Approach

**Bắt đầu ngay với Docker Compose cho local dev:**

1. Tạo project (Next.js hoặc NestJS — tuỳ bạn quen stack nào).
2. Viết `Dockerfile` cho app.
3. Viết `docker-compose.yml` với 3 services: app + PostgreSQL + Redis.
4. `docker compose up` → verify app chạy được, kết nối database được.
5. Tạo 1 bảng đơn giản (ví dụ: `products` với SKU, tên, giá, số lượng tồn kho) để kiểm tra flow từ đầu đến cuối.

Khi đã chạy được local, mở rộng dần: thêm POS endpoint, tồn kho, đơn hàng — mỗi thứ build xong là demo được ngay qua tunnel.

Bạn định dùng Next.js hay NestJS (hoặc framework khác) cho app chính?

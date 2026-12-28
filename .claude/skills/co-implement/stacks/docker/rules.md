# Docker Conventions

## Repo structure

Conventions thay đổi theo cách tổ chức source. Xác định trước khi viết compose/Dockerfile.

### Monorepo (FE + BE cùng repo)

```
project/
  frontend/
  backend/
  docker-compose.yml
  .env
```

- Compose file ở root, `build:` dùng relative path: `./frontend`, `./backend`
- Volume mount relative: `./frontend/src:/app/src`, `./backend/src:/app/src`
- `.env` và `.env.example` ở root

### Multi-repo (FE và BE là repo riêng)

```
projects/               ← folder cha, không phải git repo
  frontend/             ← repo FE
  backend/              ← repo BE
  docker-compose.yml    ← hoặc trong repo infra riêng
  .env
```

- Compose file ở folder cha hoặc repo infra riêng
- Dùng env var cho path: `${FE_PATH}`, `${BE_PATH}` trong compose
- `.env` khai báo path tới mỗi repo: `FE_PATH=./frontend`, `BE_PATH=./backend`
- Mỗi dev sửa `.env` cho đúng path máy mình, không đụng compose file
- Dockerfile nằm trong mỗi repo riêng

```yaml
# docker-compose.yml (multi-repo)
services:
  frontend:
    build: ${FE_PATH:-./ frontend}
    volumes:
      - ${FE_PATH:-./frontend}/src:/app/src
  backend:
    build: ${BE_PATH:-./backend}
    volumes:
      - ${BE_PATH:-./backend}/src:/app/src
```

## docker-compose.yml

- Mỗi service tên lowercase, không dấu gạch ngang: `frontend`, `backend`, `db`, `redis`
- `depends_on` dùng `condition: service_healthy` cho database, cache
- Named volume cho data persistence (vd `pgdata`, `redisdata`)
- Port mapping chỉ expose ra host ở dev. Production: service nội bộ không expose

## Dockerfile

- Dòng đầu tiên luôn là `# syntax=docker/dockerfile:1` — bật BuildKit features (heredoc COPY, mount cache)
- Multi-stage build: `builder` stage compile, `runtime` stage chỉ copy artifact. Kể cả placeholder Dockerfile cũng dùng multi-stage nếu cần compile (vd Java: JDK build → JRE runtime)
- Base image cụ thể tag, không dùng `latest`
- Phân biệt build image vs runtime image: JDK có `javac` nhưng nặng, JRE nhẹ hơn chỉ chạy. Không compile trên runtime image
- Layer caching: copy dependency file trước (pom.xml, package.json, go.mod, requirements.txt...), install dependencies, rồi mới copy source
- Non-root user: tạo group + user riêng → `USER app`
- Healthcheck dependency: nếu compose healthcheck dùng `curl`, runtime stage phải install `curl` (JRE, alpine mặc định không có)
- `.dockerignore` cho mỗi service: loại build output, dependency cache, `.git/`

### Base image theo stack (ví dụ — thay bằng stack thật của project)

| Stack | Build stage | Runtime stage |
| --- | --- | --- |
| Java 21 | `eclipse-temurin:21-jdk` | `eclipse-temurin:21-jre` |
| Node 20 | `node:20-alpine` | `node:20-alpine` |
| Python 3.12 | `python:3.12-slim` | `python:3.12-slim` |
| Go 1.22 | `golang:1.22-alpine` | `alpine:3.19` |

Nếu stack không có trong bảng, chọn official image + specific version tag.

## Healthcheck

- Mỗi service có healthcheck trong compose
- Interval: `10s`, timeout: `5s`, retries: `3`
- Healthcheck URL phải khớp endpoint thực tế của app. Khi task thay đổi endpoint (vd placeholder → Spring Boot), cập nhật healthcheck trong compose cùng lúc

### Healthcheck theo service (ví dụ)

| Service | Command |
| --- | --- |
| PostgreSQL | `pg_isready -U $POSTGRES_USER` |
| MySQL | `mysqladmin ping -h localhost` |
| Redis | `redis-cli ping` |
| Spring Boot (actuator) | `curl -f http://localhost:8080/actuator/health` |
| Next.js / Node HTTP | `curl -f http://localhost:3000` |
| Go HTTP | `curl -f http://localhost:8080/healthz` |

Nếu service không có trong bảng, dùng TCP check hoặc custom script.

## Environment

- `.env.example` commit — template với giá trị dev mặc định
- `.env` gitignore — giá trị thật
- Không hardcode secrets trong Dockerfile hoặc compose
- Backend đọc env qua config framework (vd Spring Boot `${VARIABLE:default}`, Node `process.env`)
- Frontend: phân biệt client-side vs server-only env vars theo framework
- Multi-repo: `.env` thêm `FE_PATH`, `BE_PATH` để mỗi dev config path riêng

## Volume mount cho dev (hot reload)

- Mount source folder, không mount cả project root
- Giữ dependency cache trong container (vd anonymous volume `/app/node_modules`, không mount `target/`)
- Không mount build output (`.next/`, `target/`, `dist/`)

## Network

- Default network cho tất cả services (compose tự tạo)
- Service gọi nhau bằng service name (vd `backend` gọi `db:5432`)
- Production: tách network nếu cần isolation giữa frontend và backend

## Production overrides (docker-compose.prod.yml)

- Không mount volume source code
- Thêm `restart: unless-stopped`
- Resource limits: `deploy.resources.limits`
- Logging driver: `json-file` với `max-size: 10m`, `max-file: 3`

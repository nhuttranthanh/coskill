Level: simple

# Web App Architecture: REST vs GraphQL vs WebSockets

## Scenarios

### 1. Traditional REST API
Build a standard REST backend (Express/FastAPI/Rails) with clearly separated endpoints: `POST /tasks`, `GET /tasks/:id`, `PATCH /tasks/:id`, etc.

**Phù hợp khi:** Bạn muốn bắt đầu nhanh, không cần real-time ngay. Thư viện, tutorial, debugging tool đều phong phú nhất.

Trade-off: Collaboration features sau này sẽ cần thêm polling hoặc bolted-on WebSocket — không clean, nhưng khả thi. Over/under-fetching là vấn đề nhỏ với app CRUD đơn giản.

```
GET  /tasks          → list tasks
POST /tasks          → create task
PATCH /tasks/:id     → update task
DELETE /tasks/:id    → delete task
POST /auth/login     → auth
```

### 2. GraphQL
Một endpoint duy nhất, client tự chọn data shape. Phù hợp khi có nhiều client (web + mobile) hoặc data model phức tạp nhiều quan hệ.

**Phù hợp khi:** Bạn dự định build mobile app sau này, hoặc task model có nhiều nested relations (projects → tasks → subtasks → comments → assignees).

Trade-off: Setup phức tạp hơn REST cho solo dev (schema, resolvers, N+1 query cần DataLoader). Auth, file upload cũng cần extra work. Overkill cho CRUD đơn giản giai đoạn đầu.

```graphql
query {
  tasks(filter: { status: ACTIVE }) {
    id
    title
    assignee { name }
    comments { body }
  }
}
```

### 3. Real-time First với WebSockets
Build xung quanh WebSocket (Socket.io, Supabase Realtime, Ably) để mọi thay đổi push xuống client ngay lập tức.

**Phù hợp khi:** Collaboration là core feature ngay từ đầu — multiple users cùng edit tasks, live cursor, notifications real-time.

Trade-off: Connection management, reconnect logic, state sync phức tạp hơn nhiều. Solo dev sẽ tốn thời gian không nhỏ cho infra thay vì feature.

### 4. REST + WebSocket Hybrid (Pragmatic)
REST cho CRUD và auth, WebSocket (hoặc Server-Sent Events) chỉ cho notification/live update khi thêm collaboration sau.

**Phù hợp khi:** Muốn bắt đầu đơn giản nhưng không đóng cửa với real-time. Đây là cách hầu hết production apps làm.

Trade-off: Hai protocol cần maintain, nhưng có thể add từng bước — không phải rewrite toàn bộ.

## Recommended Approach

**Bắt đầu với REST, thiết kế để add WebSocket sau.**

Lý do gắn với constraint của bạn:
- **Solo developer, side project**: REST có learning curve thấp nhất, ecosystem lớn nhất. Bạn muốn ship feature, không muốn debug WebSocket reconnect logic.
- **Task CRUD + auth là core**: REST là best fit — resource-based, predictable, dễ test.
- **Collaboration "maybe later"**: Đây là tín hiệu để thiết kế data model cẩn thận (tasks có `owner_id`, `workspace_id` từ đầu), nhưng chưa cần implement WebSocket ngay. Khi collaboration thành real requirement, add Server-Sent Events hoặc Supabase Realtime — không cần rewrite.
- GraphQL: skip cho đến khi bạn có multiple client types hoặc data model thực sự phức tạp.

**Stack gợi ý:** Supabase (Postgres + Auth + Realtime built-in) + REST-style client. Nếu cần real-time sau, bạn bật Realtime mà không đổi backend.

Level: simple

# So Sánh Options Deploy ML Model Inference API

## Bảng So Sánh

| Tiêu chí | Flask | FastAPI | TF Serving | Triton | SageMaker Endpoint |
|---|---|---|---|---|---|
| **Phù hợp PyTorch** | Native | Native | Cần TorchScript/ONNX | Native (TorchScript/ONNX) | Native |
| **p99 latency (CPU, ResNet50)** | ~150–300ms | ~100–200ms | Cần ONNX export (~100ms) | ~50–150ms (GPU) | cần benchmark — phụ thuộc instance type |
| **Throughput 100 req/s** | Cần nhiều workers + Gunicorn | Dễ hơn với async + workers | Hỗ trợ batching tốt | Batching & concurrency built-in | Auto-scaling — cần confirm |
| **Ops overhead** | Thấp — team đã biết | Thấp | Trung bình | Cao | Cao (nhưng managed) |
| **Chi phí infra** | Thấp | Thấp | Trung bình | Trung bình–cao | Cao — cần confirm giá với AWS |
| **Migration từ Flask** | Không cần | Nhỏ | Trung bình | Lớn | Lớn |
| **Team fit (2 ML + 1 BE)** | Tốt | Tốt | BE phải học TF ecosystem | ML engineer cần học Triton config | ML engineer cần học SageMaker |

> Các con số latency ở trên là ước tính dựa trên community benchmarks với hardware khác nhau — cần đo lường thực tế với model và hardware của bạn.

---

## Scenarios

### Scenario 1: Flask → FastAPI (migration tối thiểu)

Giữ nguyên Python ecosystem, thay Flask bằng FastAPI. Thêm Gunicorn + Uvicorn workers để đạt throughput. Optimize model loading (load once at startup, không reload mỗi request).

**Migration effort:** 1–2 ngày. Thay `@app.route` → `@app.post`, thêm Pydantic models, config workers.

```python
# FastAPI với model load một lần
from fastapi import FastAPI
import torch

app = FastAPI()
model = None

@app.on_event("startup")
async def load_model():
    global model
    model = torch.load("resnet50.pt")
    model.eval()

@app.post("/predict")
async def predict(data: InputData):
    with torch.no_grad():
        result = model(data.tensor)
    return {"prediction": result.tolist()}
```

**Chạy với:** `gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app`

**Phù hợp khi:** Muốn production-ready nhanh, chưa cần GPU serving, team quen Python web.

**Nhược điểm:** Không có batching tự động — 100 req/s với ResNet50 cần đo xem 4 workers có đủ không (phụ thuộc hardware).

---

### Scenario 2: FastAPI + TorchScript + async batching

FastAPI làm HTTP layer, nhưng thêm dynamic batching thủ công (queue requests, batch inference mỗi Xms). TorchScript compile model để tăng tốc.

```python
import asyncio
from collections import deque

batch_queue = deque()

async def batch_worker():
    while True:
        if len(batch_queue) >= 8 or (batch_queue and time_since_first > 10ms):
            batch = [batch_queue.popleft() for _ in range(len(batch_queue))]
            results = model(torch.stack([b.tensor for b in batch]))
            for b, r in zip(batch, results):
                b.future.set_result(r)
        await asyncio.sleep(0.001)
```

**Phù hợp khi:** Cần throughput cao hơn Scenario 1 mà không muốn đổi serving framework. Giảm latency tổng thể dưới load cao nhờ amortize inference cost.

**Nhược điểm:** Phức tạp hơn, cần test kỹ edge cases (queue full, timeout).

---

### Scenario 3: Triton Inference Server

Export ResNet50 sang TorchScript hoặc ONNX, serve qua Triton. Triton xử lý batching, concurrency, và multi-model tốt. FastAPI/nginx làm frontend proxy nếu cần custom logic.

```
# model_repository/resnet50/
#   config.pbtxt
#   1/model.pt

# config.pbtxt
name: "resnet50"
backend: "pytorch"
max_batch_size: 32
dynamic_batching { preferred_batch_size: [8, 16] }
```

**Phù hợp khi:** Có GPU, cần throughput cao, và team có người sẵn sàng học Triton config (~1 tuần). p99 < 200ms khả thi cao với GPU.

**Nhược điểm:** Ops overhead cao nhất trong 5 options. 2 ML engineer cần học thêm Triton model repository format, config, và troubleshoot gRPC/HTTP2.

---

### Scenario 4: SageMaker Real-time Endpoint

Deploy trực tiếp lên SageMaker, dùng PyTorch serving container. Auto-scaling, managed infra. Phù hợp nếu team đã dùng AWS ecosystem.

**Phù hợp khi:** Không muốn manage infra, đã có AWS account, và chi phí chấp nhận được. Latency phụ thuộc instance type — cần benchmark với `ml.c5.xlarge` hoặc `ml.g4dn.xlarge`.

**Nhược điểm:** Chi phí phụ thuộc hợp đồng/instance — cần xác nhận trực tiếp với AWS pricing. Cold start latency có thể là vấn đề nếu không dùng provisioned concurrency.

---

## Recommended Approach

**Cho team 3 người với constraint đã nêu: Scenario 1 trước, Scenario 3 nếu cần.**

**Bước 1 (tuần 1):** Migrate Flask → FastAPI. Lý do:
- Migration cost thấp nhất — 1 backend engineer có thể làm trong 2–3 ngày
- Loại bỏ ngay các vấn đề của Flask prototype: synchronous, single-threaded model, thiếu validation
- Với 4 Uvicorn workers + TorchScript, 100 req/s và p99 < 200ms **có khả năng đạt được trên CPU** — nhưng cần benchmark thực tế với hardware của bạn trước khi kết luận

**Bước 2 (nếu benchmark Bước 1 không đạt):** Chuyển sang Triton với GPU instance. Triton là lựa chọn tốt nhất về performance thuần túy cho PyTorch, nhưng ops complexity không xứng đáng nếu FastAPI đủ đáp ứng.

**Bỏ qua TF Serving** — cần export sang TensorFlow/ONNX, thêm friction không cần thiết khi team đang dùng PyTorch.

**Bỏ qua SageMaker** trừ khi team đã có AWS workflow và chi phí không phải vấn đề — complexity và cost không phù hợp với team 3 người ở giai đoạn này.

Trước khi bắt đầu migrate: bạn đang chạy CPU hay GPU trên production server?

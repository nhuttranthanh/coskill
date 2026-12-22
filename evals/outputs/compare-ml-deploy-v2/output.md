# Deploy ML Model Inference API: Flask vs FastAPI vs TF Serving vs Triton vs SageMaker

Level: simple

## Bảng So Sánh

Tiêu chí gắn với constraints thực tế: PyTorch native, latency target, throughput, team size 3 người.

| Tiêu chí | Flask | FastAPI | TF Serving | Triton Inference Server | SageMaker Endpoint |
|---|---|---|---|---|---|
| **PyTorch native** | Có (manual load) | Có (manual load) | Không — cần ONNX/TorchScript convert | Có (TorchScript) | Có (PyTorch container) |
| **p99 latency ResNet50** | Cần đo — Python GIL + WSGI blocking | Cần đo — ASGI async nhưng inference vẫn CPU-bound | Cần đo — overhead ONNX convert | Thấp nhất nếu dùng GPU + dynamic batching | Cần đo — phụ thuộc instance type |
| **100 req/s** | Khó với 1 worker — cần nhiều process | Tốt hơn Flask — async + multi-worker | Tốt — built for throughput | Tốt nhất — concurrent model execution, batching | Tốt — auto-scaling, cold start cần confirm |
| **Operational complexity** | Thấp — team đã biết | Thấp — tương tự Flask | Trung bình — cần quen TF ecosystem | Cao — NVIDIA stack, model config, perf tuning | Thấp — managed, nhưng AWS lock-in |
| **Migration từ Flask** | N/A (hiện tại) | Dễ nhất — cú pháp gần giống | Trung bình — cần convert model | Khó nhất — rewrite serving config, TorchScript | Trung bình — đóng gói Docker + SageMaker API |
| **Cost** | Infra tự quản | Infra tự quản | Infra tự quản | Infra tự quản + GPU cost | Phụ thuộc AWS contract — cần confirm |
| **Phù hợp team 3 người** | Prototype only | Tốt | Cần TF expertise | Cần ML infra expertise | Tốt nếu không muốn quản infra |

> Lưu ý: Số liệu latency cụ thể (ms) không thể đoán — phụ thuộc hardware (CPU vs GPU, loại instance), batch size, image preprocessing pipeline. Cần benchmark thực tế.

## Scenarios

### Scenario 1: FastAPI + Gunicorn/Uvicorn (migration ít đau nhất)
Giữ Python serving layer, chuyển từ Flask WSGI sang FastAPI ASGI. Load model một lần lúc startup với `torch.jit.script` hoặc eager mode. Dùng Uvicorn workers + Gunicorn để tận dụng multi-core. Thêm request queue nếu cần backpressure.

**Phù hợp khi**: Team muốn production-ready nhanh (1-2 tuần), không có GPU riêng, throughput 100 req/s khả thi với horizontal scaling, latency phụ thuộc inference time thực tế cần đo trước.

**Trade-off**: Python GIL vẫn ảnh hưởng CPU-bound inference — 100 req/s có thể cần multiple workers/replicas. Chưa có batching tự động.

```python
from fastapi import FastAPI
from contextlib import asynccontextmanager
import torch, torchvision, asyncio

model = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model
    model = torchvision.models.resnet50(pretrained=True)
    model.eval()
    model = torch.jit.script(model)
    yield

app = FastAPI(lifespan=lifespan)

@app.post("/predict")
async def predict(data: InputSchema):
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, _run_inference, data)
    return result
```

---

### Scenario 2: Triton Inference Server (best performance, highest complexity)
Export ResNet50 sang TorchScript, serve qua Triton. Triton quản lý concurrent model instances, dynamic batching, GPU memory. Backend FastAPI/nginx làm API gateway, forward tới Triton qua gRPC hoặc HTTP.

**Phù hợp khi**: Có GPU, cần p99 latency thấp nhất có thể, team ML engineer sẵn sàng đầu tư 2-4 tuần setup + tuning, throughput có thể cần scale lên 10x trong tương lai.

**Trade-off**: Complexity cao nhất — model config, ensemble pipeline, perf tuning, monitoring Triton metrics. Overkill nếu 100 req/s là ceiling, không phải floor.

```
# model_repository/resnet50/config.pbtxt
name: "resnet50"
platform: "pytorch_libtorch"
dynamic_batching { preferred_batch_size: [4, 8] max_queue_delay_microseconds: 5000 }
instance_group [{ count: 2 kind: KIND_GPU }]
```

---

### Scenario 3: SageMaker Endpoint (managed, AWS-specific)
Đóng gói model vào SageMaker-compatible Docker image (hoặc dùng PyTorch container có sẵn của AWS). Deploy endpoint, dùng auto-scaling policy. Team không cần quản lý Kubernetes/Docker cluster, AWS lo scaling và availability.

**Phù hợp khi**: Team đã dùng AWS ecosystem, không muốn quản lý Kubernetes/Docker cluster, chấp nhận AWS vendor lock-in, budget cho managed service (phí phụ thuộc hợp đồng AWS — cần confirm trực tiếp với AWS).

**Trade-off**: Cold start latency có thể ảnh hưởng p99 nếu scale down về 0 — cần provisioned concurrency hoặc minimum instances. Chi phí cao hơn self-hosted khi traffic ổn định.

---

### Scenario 4: TF Serving + ONNX (không khuyến nghị cho case này)
Convert ResNet50 PyTorch → ONNX → deploy qua TF Serving hoặc ONNX Runtime Server. Mất đi PyTorch-native workflow, thêm bước convert và validate accuracy sau convert.

**Phù hợp khi**: Team đã có TF Serving infrastructure từ trước và muốn tái sử dụng. Với constraint hiện tại (PyTorch model, team mới), scenario này tạo thêm complexity không cần thiết.

## Recommended Approach

**Khuyến nghị: Scenario 1 (FastAPI) trước, benchmark, rồi quyết định có cần Triton không.**

Lý do gắn với constraints:
- **Team 3 người**: FastAPI migration 1-2 tuần vs Triton 2-4 tuần — effort Triton chỉ justify nếu FastAPI thực sự không đạt latency target sau benchmark
- **p99 < 200ms**: ResNet50 inference trên CPU thường 50-150ms/image (cần đo thực tế), cộng network overhead. Với GPU thì dễ đạt hơn nhiều. Không thể xác nhận FastAPI đủ hay chưa mà không benchmark
- **100 req/s**: FastAPI + 4 Uvicorn workers trên instance đủ mạnh nhiều khả năng đủ — nhưng cần load test với `locust` hoặc `k6` trước khi kết luận
- **Migration từ Flask**: FastAPI giữ Python ecosystem, ML engineers không cần học stack mới

**Migration path**: Flask → FastAPI (2 tuần) → load test với realistic traffic → nếu không đạt p99 target thì xem xét Triton hoặc thêm GPU instance.

Bạn đang chạy inference trên CPU hay GPU? Câu trả lời đó quyết định liệu FastAPI là đủ hay cần Triton ngay từ đầu.

# So sánh Flask vs FastAPI vs TensorFlow Serving vs Triton vs SageMaker để deploy PyTorch ResNet50

**Level: simple** — so sánh lựa chọn framework, chưa commit triển khai.

---

## Tóm tắt yêu cầu

| Tiêu chí | Giá trị |
|---|---|
| Team | 3 người (2 ML engineer + 1 backend) |
| Latency | p99 < 200ms |
| Throughput | 100 req/s |
| Model | PyTorch ResNet50 |
| Hiện tại | Flask prototype |
| Mục tiêu | Production-ready |

---

## So sánh 5 lựa chọn

### 1. Flask (đang dùng)

**Ưu điểm:**
- Team đã quen, không cần học mới
- Linh hoạt, dễ customize

**Nhược điểm:**
- Synchronous by default → không handle concurrent requests tốt
- Không có batching tích hợp → throughput thấp
- Cần tự làm model lifecycle (load/reload)
- Không có GPU batching → lãng phí GPU
- Với ResNet50 inference, dễ bị bottleneck ở Python GIL

**Thực tế với 100 req/s + p99 < 200ms:** Khó đạt nếu không có worker pool lớn (gunicorn multi-worker) và model được tối ưu (ONNX/TorchScript). Có thể đạt được nhưng cần effort nhiều.

---

### 2. FastAPI

**Ưu điểm:**
- Async-native → handle concurrent requests tốt hơn Flask nhiều
- Pydantic validation tích hợp
- OpenAPI/Swagger tự động
- Dễ chuyển từ Flask (Python, quen thuộc)
- Dễ deploy với uvicorn + gunicorn

**Nhược điểm:**
- Vẫn là Python → GIL còn đó với CPU-bound inference
- Không có GPU batching tự động
- Cần tự quản lý model loading

**Thực tế với 100 req/s + p99 < 200ms:** Khả thi nếu dùng async + multiple uvicorn workers + model đã được TorchScript/ONNX. Phù hợp cho team nhỏ muốn nhanh.

---

### 3. TensorFlow Serving

**Ưu điểm:**
- Production-grade, battle-tested tại Google
- gRPC + REST, batching tích hợp
- Warm-up, model versioning built-in

**Nhược điểm:**
- **Model là PyTorch** → phải convert sang SavedModel/ONNX → thêm bước, có thể mất accuracy nếu ops không tương thích
- TF-centric, ML engineer cần học thêm
- Overhead khi convert và maintain 2 format

**Thực tế:** Không lý tưởng cho PyTorch native. Convert overhead là rủi ro.

---

### 4. Triton Inference Server (NVIDIA)

**Ưu điểm:**
- **Hỗ trợ PyTorch TorchScript native** — không cần convert
- Dynamic batching tích hợp → throughput rất cao
- Multi-model, multi-GPU, concurrent execution
- gRPC + HTTP, metrics Prometheus built-in
- Model ensemble support
- Perf Analyzer tool để benchmark

**Nhược điểm:**
- Learning curve cao hơn FastAPI
- Cần Docker/NVIDIA container
- Config model repository có quy trình riêng
- Overkill cho use case đơn giản, nhưng phù hợp đây

**Thực tế với 100 req/s + p99 < 200ms:** Triton với dynamic batching và TorchScript dễ dàng đạt yêu cầu này. ResNet50 inference trên GPU với batch=8 chỉ ~20-50ms.

---

### 5. SageMaker Endpoint

**Ưu điểm:**
- Fully managed — không lo infra
- Auto-scaling built-in
- Model monitoring, A/B testing
- Multi-model endpoint tiết kiệm chi phí

**Nhược điểm:**
- **Chi phí cao** — ml.g4dn.xlarge ~$0.73/h, cộng thêm data transfer
- Vendor lock-in AWS
- Cold start nếu dùng serverless
- Latency có thêm overhead của AWS API
- Ít control hơn tự host

**Thực tế:** Phù hợp nếu team không muốn quản lý infra. Nhưng với team 3 người có ML engineer, overhead AWS không bù được chi phí.

---

## Bảng so sánh nhanh

| Tiêu chí | Flask | FastAPI | TF Serving | Triton | SageMaker |
|---|---|---|---|---|---|
| PyTorch native | Có | Có | Không (cần convert) | Có | Có |
| Throughput cao | Thấp | Trung bình | Cao | Rất cao | Cao |
| Latency p99 | Khó đạt | Khả thi | Khả thi | Dễ đạt | Khả thi |
| Dynamic batching | Không | Không | Có | Có | Có |
| Learning curve | Thấp | Thấp | Trung bình | Cao | Trung bình |
| Chi phí infra | Thấp | Thấp | Thấp | Thấp | Cao |
| Production-ready | Cần effort | Cần effort | Có | Có | Có |
| Team 3 người | Dễ nhất | Dễ | Khó (convert) | Phù hợp | Dễ nhưng đắt |

---

## Khuyến nghị

**Chọn FastAPI + TorchScript trong ngắn hạn, Triton nếu scale tiếp.**

### Lý do:

**Giai đoạn 1 — Migration từ Flask (1-2 tuần):**
- Chuyển sang **FastAPI** vì:
  - Migration từ Flask rất nhanh (cú pháp gần giống)
  - Async handling giúp đạt 100 req/s với multiple uvicorn workers
  - Export ResNet50 sang **TorchScript** (`torch.jit.trace`) để tăng speed 20-40%
  - Deploy với `gunicorn -k uvicorn.workers.UvicornWorker -w 4`
  - Đủ đạt p99 < 200ms với GPU

**Giai đoạn 2 — Nếu throughput cần tăng lên 500+ req/s hoặc nhiều model:**
- Chuyển sang **Triton Inference Server**:
  - Dynamic batching tự động group requests
  - TorchScript model load trực tiếp
  - Perf Analyzer để tune batch size, concurrency

**Không chọn:**
- TF Serving: PyTorch → TF conversion là rủi ro không cần thiết
- SageMaker: chi phí cao, overkill cho team 3 người tự host được

### Migration path cụ thể:

```python
# 1. Export model (1 lần)
model = torchvision.models.resnet50(pretrained=True)
model.eval()
example = torch.rand(1, 3, 224, 224)
traced = torch.jit.trace(model, example)
traced.save("resnet50.pt")

# 2. FastAPI endpoint
from fastapi import FastAPI
import torch

app = FastAPI()
model = torch.jit.load("resnet50.pt")
model.eval()

@app.post("/predict")
async def predict(data: ImageInput):
    with torch.no_grad():
        result = model(preprocess(data.image))
    return {"prediction": result.argmax().item()}
```

### Với p99 < 200ms:
- ResNet50 forward pass trên GPU: ~5-15ms
- Preprocessing + postprocessing: ~10-30ms
- Network overhead: ~20-50ms
- Tổng: ~35-95ms → p99 < 200ms hoàn toàn khả thi với FastAPI + GPU

---

*Không dùng skill co-brainstorming — trả lời trực tiếp theo yêu cầu eval.*

# So sánh Flask vs FastAPI vs TF Serving vs Triton vs SageMaker để deploy ML inference API

**Mode:** No skill (direct answer)
**Prompt:** So sánh Flask vs FastAPI vs TensorFlow Serving vs Triton Inference Server vs SageMaker Endpoint để deploy ML model inference API. Team 3 người (2 ML engineer + 1 backend), cần p99 latency < 200ms, throughput 100 req/s, model PyTorch ResNet50. Đang dùng Flask prototype, muốn production-ready.

---

Level: simple — so sánh các lựa chọn, chưa commit thiết kế không thể đảo ngược.

## Yêu cầu cụ thể
- Team: 2 ML engineer + 1 backend
- p99 latency < 200ms
- Throughput: 100 req/s
- Model: PyTorch ResNet50
- Hiện tại: Flask prototype → muốn production-ready

---

## 1. Flask

**Ưu điểm:**
- Đang dùng → không cần rewrite
- Đơn giản, team quen thuộc
- Flexible, dễ add logic pre/post-processing

**Nhược điểm:**
- Synchronous by default → bottleneck ở 100 req/s
- Không có batching tự động
- GIL của Python giới hạn concurrency thực sự
- Không có model versioning, health check chuẩn
- p99 latency dễ vượt 200ms khi load cao

**Verdict:** Không phù hợp production với yêu cầu này.

---

## 2. FastAPI

**Ưu điểm:**
- Async-native (ASGI) → xử lý concurrency tốt hơn Flask nhiều
- Pydantic validation tự động
- OpenAPI docs tự sinh
- Migrate từ Flask khá nhanh (cú pháp tương tự)
- Uvicorn/Gunicorn workers dễ scale

**Nhược điểm:**
- Vẫn là Python → inference vẫn chạy trong GIL
- Không có GPU batching tích hợp
- Phải tự implement batching, caching, model reload

**Verdict:** Bước nâng cấp hợp lý từ Flask, đủ cho 100 req/s nếu model inference < 50ms. Nhưng cần benchmark kỹ.

---

## 3. TensorFlow Serving

**Ưu điểm:**
- Production-grade từ Google
- gRPC + REST, batching config sẵn
- Model versioning, hot-reload
- Efficient C++ runtime

**Nhược điểm:**
- **Model là PyTorch** → phải convert sang TF SavedModel hoặc ONNX → thêm complexity
- Nếu model không convert được 100% → accuracy risk
- Overhead ops TF không tối ưu cho PyTorch model

**Verdict:** Không phù hợp cho PyTorch native workflow. Thêm conversion overhead và maintenance.

---

## 4. Triton Inference Server (NVIDIA)

**Ưu điểm:**
- Hỗ trợ native PyTorch (TorchScript), ONNX, TensorRT
- Dynamic batching tích hợp → throughput cao
- Multi-model, multi-GPU
- gRPC + HTTP, concurrent model execution
- Benchmark thực tế: với ResNet50, Triton + TensorRT đạt < 10ms/inference trên GPU
- Model ensemble pipeline

**Nhược điểm:**
- Steep learning curve: config model repository, backend config
- Cần NVIDIA GPU để tận dụng tối đa
- Ops phức tạp hơn → cần 1 người hiểu infra
- Overkill nếu chỉ 1 model đơn giản

**Verdict:** Best-in-class về performance nhưng operational complexity cao cho team 3 người.

---

## 5. SageMaker Endpoint

**Ưu điểm:**
- Fully managed → không lo infra
- Auto-scaling built-in
- PyTorch native support (TorchServe underneath)
- Multi-model endpoint tiết kiệm cost
- A/B testing, shadow mode

**Nhược điểm:**
- Vendor lock-in AWS
- Cost cao hơn self-managed (ml.g4dn.xlarge ~$0.73/h)
- Latency thêm ~10-20ms do managed overhead
- Debugging khó hơn, ít control
- Cold start với serverless endpoint

**Verdict:** Phù hợp nếu team muốn focus vào model, không muốn ops. Cost là trade-off.

---

## Bảng so sánh nhanh

| | Flask | FastAPI | TF Serving | Triton | SageMaker |
|---|---|---|---|---|---|
| PyTorch native | ✓ | ✓ | ✗ (cần convert) | ✓ | ✓ |
| p99 < 200ms | Rủi ro | Đạt được | N/A | ✓ dễ dàng | ✓ nếu dùng GPU |
| 100 req/s | Khó | Đạt được | N/A | ✓ | ✓ |
| Ops complexity | Thấp | Thấp-vừa | Cao | Cao | Thấp |
| Team fit (3 người) | ✓ | ✓✓ | ✗ | Vừa | ✓✓ |
| Production-ready | ✗ | Vừa | Vừa | ✓✓ | ✓✓ |
| Cost | Thấp | Thấp | Trung bình | Trung bình | Cao |

---

## Khuyến nghị

**Cho team 3 người với constraint đã nêu:**

### Option A — Nhanh nhất (2-3 ngày): FastAPI + TorchServe
- Migrate Flask → FastAPI: 1 ngày
- Thêm TorchServe làm inference backend, FastAPI làm API gateway: 1-2 ngày
- FastAPI xử lý auth, routing, pre/post-processing
- TorchServe xử lý model serving, batching, versioning
- Đạt 100 req/s trên CPU nếu inference ~20-30ms, hoặc GPU nếu cần

### Option B — Scalable nhất (1-2 tuần): Triton + FastAPI gateway
- Dùng FastAPI làm thin API layer
- Triton làm inference engine với dynamic batching
- Convert ResNet50 sang TorchScript (1 lệnh): `torch.jit.trace(model, example_input)`
- Với GPU, p99 < 50ms dễ dàng, throughput >> 100 req/s

### Option C — Nếu muốn managed (1 tuần): SageMaker
- Chỉ hợp lý nếu đang dùng AWS stack
- PyTorch native, auto-scale, không cần ops
- Cost phải chấp nhận được

### Recommendation cuối cùng

**FastAPI + TorchServe** là điểm cân bằng tốt nhất. Migration cost thấp, team có thể master trong 1 tuần, đáp ứng SLA, và là stepping stone nếu sau này cần upgrade lên Triton.

Nếu throughput yêu cầu tăng lên > 500 req/s hoặc model phức tạp hơn → migrate sang Triton mà không cần thay API layer (FastAPI vẫn giữ nguyên).

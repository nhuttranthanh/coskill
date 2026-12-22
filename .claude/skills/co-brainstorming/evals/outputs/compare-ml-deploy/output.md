# So sánh Deploy NLP Transformer cho Production API

Level: simple

## Bối cảnh & Ràng buộc

- **Team:** 3 người (ML engineers, không phải DevOps chuyên nghiệp)
- **Model:** Transformer NLP ~500MB
- **SLA:** p99 latency < 200ms, throughput 100 req/s
- **Infrastructure:** Có GPU

---

## So sánh 5 options

| Tiêu chí | Flask + Gunicorn | FastAPI + Uvicorn | TensorFlow Serving | NVIDIA Triton | AWS SageMaker |
|---|---|---|---|---|---|
| **GPU support** | Qua model code tự quản | Qua model code tự quản | Native (TF/PyTorch) | Native, multi-framework | Native, managed |
| **Async / concurrency** | Sync workers — blocking khi infer | ASGI async — non-blocking I/O | gRPC + REST, concurrent batching | Dynamic batching built-in | Managed, auto-scale |
| **Latency** | Phụ thuộc model/hardware — cần benchmark | Phụ thuộc model/hardware — cần benchmark | Thấp hơn Flask do optimized serving | Thấp nhất trong nhóm self-host nhờ TensorRT | Phụ thuộc instance type — cần benchmark |
| **Throughput 100 req/s** | Khả thi nhưng cần nhiều workers, không tận dụng dynamic batching | Tốt hơn Flask, nhưng vẫn thiếu batching tự động | Dynamic batching giúp tận dụng GPU hiệu quả | Dynamic batching + model ensemble tốt nhất | Auto-scaling xử lý được, cost tăng theo tải |
| **Operational complexity** | Thấp nhất — quen thuộc | Thấp — docs tốt, type hints | Trung bình — cần config protobuf/SavedModel | Cao — cần biết Triton config, model repo | Thấp nhất về infra — AWS quản lý, cao về vendor |
| **Cost** | Chỉ server/GPU cost | Chỉ server/GPU cost | Chỉ server/GPU cost | Chỉ server/GPU cost | Server + SageMaker endpoint cost — cần confirm pricing trực tiếp với AWS |
| **Model format** | Bất kỳ (pickle, HuggingFace, etc.) | Bất kỳ | TF SavedModel / PyTorch TorchScript | TensorRT, ONNX, TF, PyTorch, TorchScript | Bất kỳ (container tùy chỉnh) |
| **Phù hợp team 3 người** | Tốt — ít moving parts | Tốt — hiện đại, dễ maintain | Trung bình — cần learn serving config | Thấp — steep learning curve | Tốt về infra, nhưng phụ thuộc AWS |

---

## Scenarios thực tế

### Scenario A: FastAPI + Uvicorn (khởi đầu nhanh)
Team tự host trên GPU instance (ví dụ EC2 g4dn hoặc bare metal). Code inference trong async endpoint, load model một lần lúc startup. Phù hợp khi team đã quen Python web framework và muốn kiểm soát toàn bộ stack.

**Lợi thế:** Quen thuộc, deploy nhanh trong ngày, dễ debug, không phụ thuộc framework serving riêng.  
**Hạn chế:** Không có dynamic batching tự động — ở 100 req/s cần tự implement batching hoặc chấp nhận GPU idle giữa requests. p99 < 200ms đạt được hay không phụ thuộc model size và GPU — cần benchmark trực tiếp.

```python
from fastapi import FastAPI
from transformers import pipeline
import asyncio

app = FastAPI()
model = pipeline("text-classification", model="./model", device=0)  # GPU

@app.post("/predict")
async def predict(text: str):
    # Chạy blocking inference trong thread pool để không block event loop
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, model, text)
    return result
```

### Scenario B: TensorFlow Serving / TorchServe (serving chuyên dụng)
Export model sang TF SavedModel hoặc TorchScript, deploy qua TF Serving hoặc TorchServe. Dynamic batching built-in giúp tận dụng GPU tốt hơn ở throughput cao.

**Lợi thế:** Dynamic batching tăng throughput; gRPC thấp latency hơn REST; production-proven cho ML workloads.  
**Hạn chế:** Phải export model đúng format (đôi khi mất 1-2 ngày với transformer custom); config phức tạp hơn FastAPI; debug khó hơn khi model misbehave.

**Phù hợp khi:** Team đã có model ổn định, cần scale throughput và tận dụng GPU tối đa, và sẵn sàng đầu tư 1 tuần setup.

### Scenario C: NVIDIA Triton Inference Server (hiệu năng cao nhất)
Triton + TensorRT optimization cho transformer. Dynamic batching, model ensemble, concurrent model execution.

**Lợi thế:** Hiệu năng cao nhất trong nhóm self-host; hỗ trợ nhiều framework; monitoring built-in (Prometheus metrics).  
**Hạn chế:** Learning curve cao nhất — cần hiểu model repository structure, config.pbtxt, TensorRT export. Với team 3 người ML (không phải MLOps), đây là rủi ro operational cao nhất. Thời gian setup có thể 1-2 tuần.

**Phù hợp khi:** SLA rất chặt, throughput cần scale lên nhiều lần, và ít nhất 1 người trong team đã có kinh nghiệm Triton.

### Scenario D: AWS SageMaker (managed, giảm ops burden)
Deploy endpoint trên SageMaker với instance GPU (ml.g4dn.xlarge hoặc tương đương). AWS quản lý infra, auto-scaling, health check.

**Lợi thế:** Giảm ops burden tối đa cho team nhỏ; tích hợp sẵn với AWS ecosystem (CloudWatch, IAM); auto-scaling khi traffic tăng.  
**Hạn chế:** Cost cao hơn self-host — cần confirm pricing trực tiếp với AWS vì phụ thuộc region, instance type, và contract; vendor lock-in; latency thêm network hop so với self-host cùng VPC.

**Phù hợp khi:** Team ưu tiên giảm ops overhead hơn tối ưu cost, và đã dùng AWS ecosystem.

---

## Recommended Approach cho team 3 người

**Bắt đầu với FastAPI + Uvicorn, planning migration path lên TF Serving nếu cần.**

Lý do gắn với ràng buộc:
- **Team 3 người:** FastAPI đủ quen thuộc để deploy trong ngày đầu, không cần học serving framework mới. Giảm rủi ro operational.
- **p99 < 200ms:** Mức này phụ thuộc model/hardware — cần benchmark trực tiếp trên GPU thật. FastAPI không thêm overhead đáng kể; bottleneck thường là inference time.
- **100 req/s:** Khả thi với FastAPI nếu implement simple batching. Nếu benchmark cho thấy GPU không đủ tải, migrate sang TF Serving/TorchServe để có dynamic batching — đây là migration có thể thực hiện trong 1 tuần.
- **SageMaker:** Chỉ nên xét khi team muốn loại bỏ toàn bộ infra management và chấp nhận cost premium — confirm pricing với AWS trước.
- **Triton:** Reserve cho khi thực sự cần throughput rất cao (>500 req/s) hoặc có người trong team đã biết Triton.

**Migration path:** FastAPI → (nếu throughput không đủ) TF Serving/TorchServe → (nếu cần scale lớn) Triton

Trước khi commit vào bất kỳ option nào: benchmark inference time của model trên GPU thật với batch size 1 — nếu single inference > 150ms thì p99 < 200ms sẽ rất khó đạt bất kể serving framework nào.

Bạn đang dùng HuggingFace Transformers hay framework khác để train model, và model đã được export sang định dạng gì chưa?

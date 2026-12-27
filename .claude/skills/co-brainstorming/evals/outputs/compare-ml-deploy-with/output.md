# Deploy ML Inference API: Flask vs FastAPI vs TF Serving vs Triton vs SageMaker

Level: simple — đây là bài so sánh options trước khi commit, không phải implement ngay.

## Scenarios

### Scenario 1: FastAPI + TorchServe (tự host)

Migrate từ Flask sang FastAPI làm HTTP layer, dùng TorchServe làm inference engine cho PyTorch. Backend engineer xử lý FastAPI routing và middleware; ML engineer quản lý model packaging với TorchServe.

**Tại sao khác Flask prototype:**
- FastAPI có async natively — concurrent requests không block GIL như Flask sync
- TorchServe được PyTorch team build, hỗ trợ ResNet50 out-of-the-box với dynamic batching
- Dynamic batching gom nhiều requests vào 1 forward pass → throughput cao hơn nhiều

**Effort:** 1–2 tuần để port từ Flask prototype. ML engineer viết `handler.py` cho TorchServe, backend wires FastAPI endpoint.

**Trade-off:** Phải tự quản lý infra (Docker, scaling). Phù hợp nếu team muốn kiểm soát infra và không muốn vendor lock-in.

```python
# TorchServe handler (ML engineer viết)
class ResNetHandler(BaseHandler):
    def preprocess(self, data):
        # decode image, resize to 224x224, normalize
        ...
    def inference(self, data):
        return self.model(data)

# FastAPI endpoint (backend engineer viết)
@app.post("/predict")
async def predict(file: UploadFile):
    response = await torchserve_client.post("/predictions/resnet50", ...)
    return response.json()
```

**Phù hợp khi:** Team muốn production-ready nhanh, kiểm soát cost, không có AWS budget lớn.

---

### Scenario 2: Triton Inference Server (NVIDIA)

Dùng Triton thay TorchServe làm inference engine. Triton hỗ trợ PyTorch TorchScript/ONNX, có concurrent model execution và dynamic batching mạnh hơn TorchServe.

**Điểm mạnh thực sự:**
- Nếu có GPU: Triton tối ưu GPU utilization tốt hơn TorchServe đáng kể
- ONNX export từ ResNet50 → Triton → latency thường giảm 20–40% so với TorchServe (cần benchmark trên hardware cụ thể — không đảm bảo con số này)
- gRPC support nếu internal services cần low-latency

**Trade-off:** Learning curve cao hơn — model config phức tạp hơn TorchServe. Triton nặng hơn, overhead setup lớn hơn với team 3 người.

```bash
# Model repository structure cho Triton
models/
  resnet50/
    config.pbtxt          # batch size, input/output shapes
    1/model.onnx          # exported từ PyTorch
```

**Phù hợp khi:** Team có GPU infrastructure, cần throughput rất cao (>500 req/s), hoặc chạy nhiều models cùng lúc. Cho 100 req/s với 3 người thì overkill — setup cost không tương xứng.

---

### Scenario 3: SageMaker Endpoint (managed AWS)

Deploy trực tiếp lên SageMaker Real-time Inference. Upload model artifact, AWS quản lý scaling, health check, blue/green deployment.

**Thực tế với constraint của team:**
- 2 ML engineer quen AWS thì setup trong 1 ngày; không quen thì mất 1 tuần
- Auto-scaling out-of-the-box — không cần backend engineer quản lý infra
- SageMaker hỗ trợ PyTorch container sẵn, không cần viết Dockerfile từ đầu

**Cost:** Phụ thuộc instance type và traffic pattern — cần confirm với AWS pricing calculator, không ước tính ở đây.

**Trade-off:** Vendor lock-in với AWS. Cold start nếu dùng serverless variant. Chi phí thường cao hơn self-host ở scale nhỏ.

**Phù hợp khi:** Team đã có AWS stack, không muốn quản lý infra, và cost không phải constraint cứng.

---

### Scenario 4: FastAPI + inline inference (không tách inference engine)

Chạy model trực tiếp trong FastAPI process, không dùng TorchServe hay Triton. Đơn giản nhất, gần nhất với Flask prototype hiện tại.

**Vấn đề với approach này:**
- Python GIL: dù FastAPI async, PyTorch inference vẫn blocking → concurrent requests xếp hàng
- 100 req/s với ResNet50 (mỗi inference ~10–50ms tùy hardware) → cần đo cụ thể, nhưng GIL là rủi ro thực
- Không có dynamic batching → GPU underutilized

**Giải pháp một phần:** Chạy nhiều worker process (Gunicorn + Uvicorn), mỗi process load model riêng. Tốn RAM nhưng bypass GIL.

**Phù hợp khi:** Cần production trong 2–3 ngày, chưa có thời gian setup TorchServe/Triton, và hardware đủ mạnh. Không phải long-term solution.

---

## Recommended Approach

**FastAPI + TorchServe** là fit tốt nhất cho team này.

**Lý do gắn với constraints:**
- **p99 < 200ms + 100 req/s:** Dynamic batching của TorchServe giải quyết throughput; FastAPI async xử lý concurrent HTTP mà không block. TorchServe đã được benchmark với ResNet50 — nhưng con số chính xác phụ thuộc hardware của team, cần đo trên actual infra.
- **Team 3 người:** Phân công rõ — ML engineer viết TorchServe handler (ML domain), backend engineer viết FastAPI layer (web domain). Không có vùng mờ.
- **Từ Flask prototype:** Migration path rõ ràng — giữ nguyên business logic, chỉ swap HTTP layer và tách inference ra TorchServe.
- **Không over-engineer:** Triton mạnh hơn nhưng không cần thiết ở 100 req/s với team nhỏ. SageMaker tiện nhưng thêm dependency AWS và cost.

**Migration path từ Flask:**
1. Export Flask route logic → FastAPI endpoint (1–2 ngày)
2. Đóng gói ResNet50 vào TorchServe archive (`torch-model-archiver`) — ML engineer (2–3 ngày)
3. Docker Compose: FastAPI + TorchServe trên cùng host, hoặc tách 2 service
4. Load test với Locust/k6 để xác nhận p99 < 200ms trước khi go live

**Điều cần xác minh trước khi commit:** Team đang chạy CPU hay GPU? Nếu CPU-only, TorchServe dynamic batching ít hiệu quả hơn nhiều và cần tính toán số worker khác.

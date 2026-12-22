Level: simple

# Monthly Report Automation: Text File → Google Sheets / Excel Online

## Scenarios

**Scenario 1: Python script + gspread/openpyxl (DIY, fully local)**
Viết Python script đọc text file, xử lý data, generate report, rồi dùng `gspread` (Google Sheets API) hoặc `openpyxl` + OneDrive API upload lên Excel Online. Chạy bằng cron job hoặc Task Scheduler.

- Ưu: kiểm soát hoàn toàn, không phí thêm, logic tùy biến cao
- Nhược: phải tự quản lý OAuth credentials, cron job, error handling; khi script fail không có alerting tự động
- Phù hợp khi: team có Python developer, budget thấp, cần transform data phức tạp

**Scenario 2: n8n / Make (Zapier tương tự) — low-code automation**
Dùng workflow automation tool: trigger hàng tháng, đọc file (từ local, S3, hoặc email attachment), xử lý data qua built-in nodes, ghi thẳng vào Google Sheets hoặc Excel Online qua native connectors.

- Ưu: không cần code nhiều, có retry/alerting tích hợp, visual workflow dễ maintain
- Nhược: phí subscription (Make free tier có limit; n8n self-host free), logic phức tạp vẫn cần code node
- Phù hợp khi: team không chuyên về code, cần setup nhanh, đã dùng Make/Zapier cho automation khác

**Scenario 3: Google Apps Script (nếu chọn Google Sheets)**
Upload text file lên Google Drive, dùng Apps Script đọc file và ghi vào Sheets. Trigger bằng time-based trigger tích hợp sẵn.

- Ưu: hoàn toàn trong hệ sinh thái Google, không cần server riêng, free
- Nhược: bị giới hạn trong Google ecosystem, debug khó hơn, không phù hợp nếu file nằm ngoài Drive
- Phù hợp khi: đã dùng Google Workspace, không muốn thêm infra, volume data nhỏ

**Scenario 4: Cloud function + scheduled trigger (AWS Lambda / GCP Cloud Functions)**
Deploy hàm cloud chạy monthly, đọc file từ S3/GCS, xử lý, ghi vào Sheets/Excel qua API. Fully serverless.

- Ưu: scalable, có logging/alerting tốt (CloudWatch/Cloud Logging), không cần server
- Nhược: overkill cho usecase đơn giản, cần biết cloud infra, cold start latency không đáng kể nhưng setup phức tạp hơn
- Phù hợp khi: đã có cloud infra, cần audit trail, hoặc file nằm trên cloud storage

## Recommended Approach

**Scenario 1 (Python + cron) nếu có dev; Scenario 2 (n8n/Make) nếu không có dev.**

Lý do: hai scenario này cover phần lớn trường hợp — Python cho full control và zero subscription cost, n8n/Make cho speed và visual debuggability. Google Apps Script (Scenario 3) là lựa chọn tốt nếu stack đã là Google Workspace và không muốn thêm dependency. Cloud function (Scenario 4) chỉ cần thiết khi đã có cloud infra sẵn.

Một điểm cần confirm trước khi implement: file text customer data được lưu ở đâu (local server, cloud storage, email)? Vị trí file ảnh hưởng trực tiếp đến cách trigger và đọc data trong mọi scenario.

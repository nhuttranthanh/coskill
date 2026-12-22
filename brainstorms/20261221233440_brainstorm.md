---
id: "20261221233440"
title: "Tự động hóa báo cáo khách hàng hàng tháng lên Google Sheets / Excel Online"
request: "We have a text file with customer data (names, emails, purchase history) and we need to generate a monthly report and automatically upload it to a shared Google Sheets or Excel Online. What are the different ways we can approach this automation?"
level: simple
status: active
---

Level: simple

# Tự động hóa báo cáo khách hàng hàng tháng lên Google Sheets / Excel Online

## Scenarios

### 1. Python Script + Scheduler (cron / Task Scheduler)
Viết script Python đọc file text, xử lý dữ liệu bằng `pandas`, rồi upload lên Google Sheets qua `gspread` hoặc lên Excel Online qua Microsoft Graph API. Chạy tự động bằng cron (Linux/macOS) hoặc Windows Task Scheduler.

**Ưu điểm:** Kiểm soát hoàn toàn logic xử lý, dễ debug, không phụ thuộc dịch vụ bên ngoài, chi phí gần như 0.

**Nhược điểm:** Cần máy luôn chạy (hoặc server), cần biết Python và setup cron. Nếu máy tắt đúng lúc chạy thì bị bỏ qua.

**Phù hợp khi:** Team có người biết Python, muốn tự host, dữ liệu nhạy cảm không muốn qua cloud bên thứ 3.

```python
import pandas as pd
import gspread
from google.oauth2.service_account import Credentials

df = pd.read_csv("customers.txt", sep="\t")
monthly = df.groupby("month")["purchase_amount"].sum().reset_index()

gc = gspread.authorize(Credentials.from_service_account_file("key.json", scopes=[...]))
ws = gc.open("Monthly Report").sheet1
ws.update([monthly.columns.tolist()] + monthly.values.tolist())
```

---

### 2. Google Apps Script (nếu đích là Google Sheets)
Viết script trực tiếp trong Google Sheets (Tools → Apps Script). Script đọc file từ Google Drive, xử lý, điền vào sheet, và trigger tự động bằng **Time-driven trigger** hàng tháng — không cần server bên ngoài.

**Ưu điểm:** Không cần server, trigger tích hợp sẵn, chạy trong hệ sinh thái Google, dễ chia sẻ với team.

**Nhược điểm:** Chỉ dùng được với Google Sheets (không phải Excel Online). File nguồn phải ở Google Drive. Logic phức tạp khó maintain hơn Python.

**Phù hợp khi:** Team đang dùng Google Workspace, muốn zero-infrastructure, đích là Google Sheets.

---

### 3. No-code / Low-code: Make (Integromat) hoặc Zapier
Dùng platform tự động hóa như **Make.com** hoặc **Zapier** để tạo workflow: watch folder (Google Drive / Dropbox / OneDrive) → parse file → ghi vào Google Sheets hoặc Excel Online. Không cần viết code.

**Ưu điểm:** Setup nhanh (vài giờ), không cần lập trình, dễ chỉnh sửa flow, có UI trực quan.

**Nhược điểm:** Chi phí phụ thuộc gói subscription (cần confirm với provider — Make có free tier giới hạn, Zapier tương tự). Logic parse file text phức tạp có thể cần custom module. Dữ liệu đi qua server bên thứ 3.

**Phù hợp khi:** Team không có dev, cần ra kết quả nhanh, dữ liệu không quá nhạy cảm.

---

### 4. Power Automate (nếu đích là Excel Online / Microsoft 365)
Microsoft **Power Automate** có connector sẵn cho Excel Online và OneDrive/SharePoint. Tạo flow chạy theo lịch, đọc file, transform data, ghi vào Excel Online — không cần code, tích hợp sâu với Microsoft 365.

**Ưu điểm:** Native với Microsoft ecosystem, không cần server, có license nếu team đang dùng Microsoft 365.

**Nhược điểm:** Chỉ mạnh với Excel Online (không phải Google Sheets). Logic data transformation có giới hạn so với code. Cần Microsoft 365 license.

**Phù hợp khi:** Team đang dùng Microsoft 365, đích là Excel Online, muốn zero-code.

---

### 5. Cloud Function / Serverless (AWS Lambda, Google Cloud Functions)
Deploy script Python lên serverless platform, trigger bằng **Cloud Scheduler** (GCP) hoặc **EventBridge** (AWS) theo cron hàng tháng. File nguồn ở cloud storage (S3, GCS).

**Ưu điểm:** Không cần server quản lý, tự scale, reliable hơn local cron. Phù hợp nếu pipeline sẽ mở rộng.

**Nhược điểm:** Phức tạp hơn local script, cần kiến thức cloud, chi phí phụ thuộc usage (thường rất thấp cho batch hàng tháng — cần verify với provider). File nguồn cần đưa lên cloud storage.

**Phù hợp khi:** Team đã dùng cloud (GCP/AWS), muốn reliability và scalability, có kế hoạch mở rộng pipeline sau này.

---

## Recommended Approach

**Khởi đầu với Scenario 1 (Python Script + cron)** nếu team có người biết Python — đây là lựa chọn đơn giản nhất, kiểm soát tốt nhất, và chi phí thấp nhất. Có thể migrate lên Scenario 5 (Cloud Function) sau khi logic ổn định nếu cần reliability cao hơn.

**Nếu không có dev:** dùng Scenario 3 (Make/Zapier) để có kết quả nhanh, hoặc Scenario 4 (Power Automate) nếu team đang trong Microsoft 365.

**Câu hỏi chính cần xác định trước khi chọn:**
- Đích là Google Sheets hay Excel Online? (ảnh hưởng lớn đến tool)
- Team có người biết Python không?
- File nguồn hiện đang ở đâu (local máy tính, Google Drive, OneDrive)?
- Dữ liệu có nhạy cảm không (ảnh hưởng quyết định dùng no-code qua cloud bên thứ 3)?

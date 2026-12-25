---
id: "20261225053725"
title: Deploy static website lên Netlify
source: "20261221175712"
approach: Netlify (Git-based CI/CD, deploy preview, custom domain + HTTPS) — nhánh "Netlify" của Recommended
level: simple
status: active
---
# Plan: Deploy static website lên Netlify

## Goal
Website static được deploy tự động mỗi khi code vào `main`, có preview để xem trước thay đổi và chạy trên domain riêng qua HTTPS — đúng mục tiêu "dễ dùng, miễn phí, chuyên nghiệp" của brainstorm.

## Approach
Recommended của brainstorm là "Vercel hoặc Netlify": Vercel khi dùng Next.js/React, Netlify khi dùng framework khác hoặc muốn linh hoạt hơn. User chưa chọn framework, nên chọn Netlify vì hợp với nhiều framework hơn và dễ đổi framework về sau. Cả hai đều có tier miễn phí và cùng mô hình kết nối Git, nên đổi sang Vercel sau này tốn ít công.
- GitHub Pages: loại vì không có preview cho mỗi PR.
- S3 + CloudFront / Cloudflare Pages: chỉ cân nhắc khi cần kiểm soát infra hoặc bandwidth lớn (giữ làm đường lui, xem T2.4).

## Assumptions
- Site dùng HTML/CSS/JS thuần hoặc static site generator không phải Next.js. Nếu sai (dùng Next.js/React) thì đổi sang Vercel; các phase giữ nguyên, thay `netlify.toml` bằng cấu hình Vercel.
- Code website nằm trong một repo GitHub theo Git workflow của CLAUDE.md (`main` = release, `dev` = tích hợp, PR vào `dev`). Nếu repo ở nơi khác (GitLab, local) thì T1.3 đổi bước kết nối Git.
- User có (hoặc sẽ mua) một domain riêng. Nếu không thì bỏ Phase 3, dùng subdomain `*.netlify.app` mà Netlify cấp.
- Tier miễn phí của Netlify đủ cho lượng truy cập hiện tại. Nếu sai thì xem lại giới hạn và chuyển theo T2.4.

## Scope
- **Làm:** deploy tự động từ Git, preview cho thay đổi trước khi lên `main`, rollback, custom domain + HTTPS.
- **Để sau:** serverless/edge functions, form handling, analytics, A/B test, tối ưu cache/headers chi tiết.

## Steps
### Phase 1: Site chạy trên URL Netlify — mở được trang thật trên internet
- [ ] **T1.1 Xác định lệnh build và thư mục publish** (S)
  - **Mục tiêu:** biết chính xác Netlify cần chạy lệnh gì và lấy file ở thư mục nào, để cấu hình không phải đoán.
  - **File:** `README.md` của repo website (dự kiến) — ghi lệnh build và thư mục output
  - **Nghiệm thu:**
    - Chạy lệnh build trên máy local (hoặc không cần build nếu là HTML thuần) và thấy thư mục output có `index.html`
    - Mở `index.html` trong thư mục output bằng trình duyệt hiển thị đúng trang chủ
- [ ] **T1.2 Thêm cấu hình Netlify vào repo** (S)
  - **Mục tiêu:** cấu hình build nằm trong Git để ai deploy cũng cho cùng kết quả và dễ chuyển host sau này.
  - **File:** `netlify.toml` (dự kiến) ở gốc repo website
  - **Nghiệm thu:**
    - `netlify.toml` có `[build]` với `command` và `publish` khớp T1.1
    - File được merge vào `dev` qua PR (không push thẳng)
  - **Phụ thuộc:** T1.1
- [ ] **T1.3 Kết nối repo với Netlify, production branch là `main`** (S)
  - **Mục tiêu:** Netlify tự build từ repo, và chỉ `main` lên production đúng Git workflow.
  - **File:** không đổi file trong repo (thao tác trên dashboard Netlify)
  - **Nghiệm thu:**
    - Trong Site settings của Netlify, production branch hiển thị là `main`
    - Deploy đầu tiên có trạng thái Published và mở được URL `*.netlify.app`
  - **Phụ thuộc:** T1.2
- [ ] **T1.4 Kiểm tra deploy tự động khi merge vào `main`** (S)
  - **Mục tiêu:** xác nhận vòng "sửa → PR → merge → lên site" chạy không cần thao tác tay.
  - **File:** một thay đổi nhỏ có thể thấy được trên trang chủ (vd dòng chữ trong `index.html`, dự kiến)
  - **Nghiệm thu:**
    - Merge PR `dev` → `main` thì danh sách Deploys của Netlify xuất hiện một deploy mới không cần bấm tay
    - Tải lại URL `*.netlify.app` thấy dòng chữ mới
  - **Phụ thuộc:** T1.3

### Phase 2: Xem trước và quay lui an toàn — sửa site mà không sợ hỏng production
- [ ] **T2.1 Bật deploy preview cho PR** (S)
  - **Mục tiêu:** mỗi PR có URL riêng để xem thay đổi trước khi merge.
  - **File:** không đổi file trong repo (cài đặt Build & deploy trên Netlify)
  - **Nghiệm thu:**
    - Mở một PR thử vào `dev` thì PR đó có link deploy preview do Netlify comment/check gắn vào
    - Link preview hiển thị thay đổi của PR, URL production không đổi
- [ ] **T2.2 Bật branch deploy cho `dev`** (S)
  - **Mục tiêu:** có một bản staging luôn phản ánh nhánh tích hợp `dev`.
  - **File:** không đổi file trong repo (cài đặt Branch deploys trên Netlify)
  - **Nghiệm thu:**
    - Merge một PR vào `dev` thì Netlify tạo deploy cho nhánh `dev` tại URL riêng của nhánh
    - Nội dung URL nhánh `dev` khác production cho tới khi `dev` được merge vào `main`
  - **Phụ thuộc:** T1.3
- [ ] **T2.3 Diễn tập rollback** (S)
  - **Mục tiêu:** biết cách đưa production về bản trước trong vài thao tác khi deploy lỗi.
  - **File:** không đổi file trong repo
  - **Nghiệm thu:**
    - Trong danh sách Deploys, publish lại deploy trước đó và tải lại URL production thấy nội dung cũ
    - Publish lại deploy mới nhất và thấy nội dung mới trở lại
  - **Phụ thuộc:** T1.4
- [ ] **T2.4 Giữ đường lui sang host khác** (S)
  - **Mục tiêu:** đảm bảo chuyển sang Vercel, Cloudflare Pages hoặc S3 + CloudFront (như brainstorm nêu) chỉ cần đổi cấu hình, không viết lại site.
  - **File:** `README.md` của repo website (dự kiến) — mục "Deploy"
  - **Nghiệm thu:**
    - README ghi lệnh build, thư mục output và những gì đang cấu hình trên dashboard Netlify (production branch, branch deploy, domain)
    - Grep repo không thấy code phụ thuộc tính năng riêng của Netlify (vd `netlify/functions/`, `_redirects` dạng chỉ Netlify hiểu); nếu có thì liệt kê trong README
  - **Phụ thuộc:** T1.2

### Phase 3: Domain riêng + HTTPS — site chạy ở địa chỉ chính thức
- [ ] **T3.1 Thêm custom domain vào site Netlify** (S)
  - **Mục tiêu:** khai báo domain chính thức cho site.
  - **File:** không đổi file trong repo (Domain management trên Netlify)
  - **Nghiệm thu:**
    - Domain hiển thị trong Domain management của site, kèm bản ghi DNS Netlify yêu cầu
  - **Phụ thuộc:** T1.3
- [ ] **T3.2 Trỏ DNS từ nhà đăng ký domain** (S)
  - **Mục tiêu:** domain trỏ về Netlify theo đúng bản ghi Netlify đưa ra.
  - **File:** không đổi file trong repo (DNS tại nhà đăng ký domain)
  - **Nghiệm thu:**
    - `dig +short <domain>` (hoặc `nslookup`) trả về giá trị khớp bản ghi Netlify yêu cầu ở T3.1
    - Netlify đánh dấu domain là đã cấu hình xong (không còn cảnh báo DNS)
  - **Phụ thuộc:** T3.1
- [ ] **T3.3 Kiểm tra HTTPS và chuyển hướng** (S)
  - **Mục tiêu:** truy cập bằng domain luôn qua HTTPS với chứng chỉ hợp lệ.
  - **File:** không đổi file trong repo
  - **Nghiệm thu:**
    - `curl -I https://<domain>` trả về mã 200 và trình duyệt không báo lỗi chứng chỉ
    - `curl -I http://<domain>` trả về mã 3xx với `Location` là `https://<domain>`
  - **Phụ thuộc:** T3.2

## Risks & Checks
- Deploy preview của Netlify mặc định có thể chỉ áp dụng cho PR vào production branch, trong khi workflow ở đây mở PR vào `dev` → xác minh trong cài đặt Deploy Previews của Netlify khi làm T2.1; nếu không chọn được thì dựa vào branch deploy `dev` (T2.2) làm staging.
- Giới hạn tier miễn phí (bandwidth, số phút build) có thể thay đổi → user xác minh trên trang pricing chính thức của Netlify trước khi đi production; vượt giới hạn thì dùng T2.4 để chuyển host.
- DNS có thể mất thời gian lan truyền → nếu T3.2 chưa đạt, kiểm tra lại sau thay vì sửa bản ghi liên tục.

## Done when
- Merge vào `main` tự động cập nhật `https://<domain>` (hoặc `*.netlify.app` nếu bỏ Phase 3) mà không thao tác tay.
- Có cách xem trước thay đổi trước khi lên production (deploy preview hoặc branch deploy `dev`).
- Đã rollback thử thành công một lần, và README ghi đủ để chuyển sang host khác.

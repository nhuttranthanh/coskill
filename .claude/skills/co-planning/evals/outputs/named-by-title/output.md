---
id: "20261224164251"
title: "Deploy static website lên Netlify"
source: "20261221175712"
approach: "Netlify (Recommended: Vercel/Netlify) — deploy tự động từ Git, preview mỗi PR, custom domain + HTTPS"
level: simple
status: active
---
# Plan: Deploy static website lên Netlify

## Goal
Static website được deploy tự động mỗi lần push, có preview cho từng PR và chạy trên domain riêng với HTTPS, không phải tự quản lý infra.

## Approach
Theo Recommended của brainstorm: Vercel hoặc Netlify là cân bằng tốt nhất giữa dễ dùng, miễn phí và chuyên nghiệp. Chọn Netlify vì chưa biết framework và brainstorm gợi ý Netlify cho trường hợp không phải Next.js/React; hai nền tảng có cùng luồng (nối repo → build → deploy) nên các bước dưới đây gần như giữ nguyên nếu đổi sang Vercel.
- GitHub Pages: bỏ, vì không có preview cho mỗi PR.
- S3 + CloudFront / Cloudflare Pages: để dành làm đường lui khi cần kiểm soát infra hoặc bandwidth lớn.

## Assumptions
- Site chưa dùng Next.js/React → dùng Netlify. Nếu sai: đổi sang Vercel; các phase giữ nguyên, chỉ thay tên nền tảng và file cấu hình (`vercel.json` thay cho `netlify.toml`).
- Code nằm trên một Git repo (GitHub/GitLab/Bitbucket) và branch production là `main`. Nếu sai: đổi branch production trong cấu hình site; nếu repo theo luồng `dev` → `main`, thêm branch deploy cho `dev` làm môi trường staging.
- Dùng free tier. Nếu traffic vượt giới hạn free tier: xem Phase 3 (đường lui) hoặc lên gói trả phí.
- Đã có (hoặc sẽ mua) một domain. Nếu chưa có: dừng ở URL `*.netlify.app` sau Phase 2, bỏ Phase 3 cho tới khi có domain.

## Scope
- **Làm:** build và deploy site, deploy tự động khi push, preview cho PR, rollback, custom domain + HTTPS, giữ cấu hình build đủ portable để chuyển nền tảng.
- **Để sau:** edge/serverless functions, form handling, analytics, tối ưu performance/caching chi tiết, chuyển sang S3 + CloudFront hay Cloudflare Pages.

## Steps
### Phase 1: Site chạy trên URL mặc định của Netlify — mở được từ trình duyệt
- [ ] Xác định build command và thư mục output (vd `npm run build` → `dist/`; site HTML thuần thì không cần build) — xong khi: chạy build từ repo sạch trên máy local ra đúng thư mục output không lỗi (S)
- [ ] Tạo tài khoản Netlify và nối với Git repo — xong khi: repo hiện trong danh sách site của Netlify (S)
- [ ] Cấu hình build command, output dir, phiên bản runtime (nếu có) rồi chạy deploy đầu tiên — xong khi: deploy log báo thành công và có URL `*.netlify.app` (S)
- [ ] Kiểm tra site trên URL đó — xong khi: trang chủ và các trang chính mở được, CSS/JS/ảnh load đủ, không có link nội bộ 404 (S)

### Phase 2: Workflow tự động — push là deploy, PR có preview, có thể rollback
- [ ] Đưa cấu hình build vào repo (`netlify.toml`: build command, publish dir, phiên bản runtime) — xong khi: đổi cấu hình trên dashboard về trống mà deploy vẫn chạy đúng nhờ file trong repo (S)
- [ ] Bật auto-deploy cho branch production — xong khi: push một commit nhỏ lên `main` và thay đổi hiện trên site mà không thao tác tay (S)
- [ ] Bật deploy preview cho PR — xong khi: mở một PR thử và PR có link preview riêng phản ánh thay đổi trong PR (S)
- [ ] Thử rollback — xong khi: publish lại một deploy cũ từ danh sách deploy, site quay về bản cũ, rồi publish lại bản mới nhất (S)
- [ ] Giữ build portable (đường lui sang S3 + CloudFront / Cloudflare Pages) — xong khi: build chỉ dựa vào build command + thư mục output chuẩn, không phụ thuộc tính năng riêng của Netlify; ghi lại build command và output dir trong README (S)

### Phase 3: Domain riêng + HTTPS — site chạy trên domain thật
- [ ] Thêm custom domain vào site trên Netlify — xong khi: domain hiện trong phần Domain settings kèm hướng dẫn DNS (S)
- [ ] Cấu hình DNS tại nhà cung cấp domain (hoặc chuyển nameserver sang Netlify) — xong khi: `dig <domain>` trả về bản ghi Netlify chỉ định (M — phụ thuộc thời gian DNS lan truyền)
- [ ] Bật HTTPS — xong khi: certificate được cấp, `https://<domain>` mở được và `http://` tự chuyển sang `https://` (S)
- [ ] Chốt một dạng domain chính (apex hoặc `www`) — xong khi: dạng còn lại redirect về dạng chính (S)
- [ ] Kiểm tra lại toàn site trên domain thật — xong khi: các trang chính, asset và link nội bộ hoạt động như trên URL `*.netlify.app` (S)

## Risks & Checks
- Giới hạn free tier (bandwidth, số phút build) thay đổi theo thời gian → xác minh trên trang pricing của Netlify trước khi chốt; nếu vượt thì dùng đường lui ở Phase 2 sang Cloudflare Pages hoặc S3 + CloudFront.
- Build trên Netlify khác local (phiên bản Node/runtime) → ghim phiên bản trong `netlify.toml` (Phase 2).
- DNS cấu hình sai làm site trên domain thật không truy cập được → giữ URL `*.netlify.app` hoạt động song song và kiểm tra bằng `dig` trước khi báo xong.

## Done when
- Push lên `main` tự động cập nhật site trên `https://<domain>`, không cần thao tác tay.
- Mỗi PR có link preview riêng.
- Đã thử rollback về một deploy cũ thành công.
- Build command và output dir được ghi trong repo, đủ để deploy lại trên nền tảng khác.

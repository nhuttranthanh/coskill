Level: simple

# App Theo Dõi Chi Tiêu Cá Nhân — Lựa Chọn Công Nghệ

## Các Phương Án

- **Phương án 1 — Web App với React + Vite (khuyên dùng cho người biết JS)**
  Xây dựng một Single Page App chạy trên trình duyệt. Dữ liệu lưu localStorage hoặc Firebase/Supabase. Nhanh khởi động, deploy miễn phí trên Vercel/Netlify. Phù hợp nếu bạn đã biết JavaScript/TypeScript. Hạn chế: không có notification native, cần internet để sync.

- **Phương án 2 — Mobile App với Flutter (một code, chạy cả iOS lẫn Android)**
  Flutter dùng Dart — cú pháp tương tự Java/Kotlin, dễ học. Cho ra app native thật sự, có push notification, offline-first với SQLite/Hive. Thời gian học ban đầu cao hơn web, nhưng kết quả là app thực trên điện thoại — rất phù hợp cho chi tiêu cá nhân vì mở app mọi lúc.

- **Phương án 3 — Mobile App với React Native (nếu bạn đã biết React)**
  Dùng lại kiến thức JavaScript/React, compile ra iOS + Android. Cộng đồng lớn, nhiều thư viện. Nhược điểm: cấu hình phức tạp hơn Flutter đôi chút, một số tính năng native cần viết thêm native module.

- **Phương án 4 — Progressive Web App (PWA) với Vue hoặc React**
  Web app nhưng cài được lên màn hình điện thoại như app thật. Offline qua Service Worker, không cần qua App Store. Phù hợp nếu muốn vừa có web vừa có "cảm giác mobile" mà không học Flutter/RN.

- **Phương án 5 — No-code / Spreadsheet (Google Sheets + Apps Script)**
  Nếu mục tiêu chính là theo dõi chi tiêu chứ không phải học lập trình: Google Sheets đủ mạnh, Apps Script tự động hóa được nhiều thứ. Nhanh nhất để bắt đầu, nhưng không có UX đẹp và khó mở rộng.

## Recommended Approach

**Nếu bạn đã biết JavaScript/React** → Chọn **Phương án 1 (React Web App)** hoặc **Phương án 3 (React Native)** tùy theo bạn muốn web hay mobile. React Native cho trải nghiệm mobile tốt hơn, React Web triển khai nhanh hơn.

**Nếu bạn mới học lập trình hoặc muốn app mobile "xịn"** → Chọn **Phương án 2 (Flutter)**. Dart dễ học, Flutter cho UI đẹp, offline sẵn — rất phù hợp cho app theo dõi chi tiêu hàng ngày.

**Nếu chỉ muốn dùng ngay, không cần dev** → **Phương án 5** là nhanh nhất.

Hai câu hỏi để quyết định chính xác hơn: (1) Bạn đã biết ngôn ngữ/framework nào chưa? (2) Bạn muốn app chạy trên web hay điện thoại?

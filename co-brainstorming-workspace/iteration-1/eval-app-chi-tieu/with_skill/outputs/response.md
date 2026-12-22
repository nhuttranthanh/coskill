Level: simple

# App Theo Dõi Chi Tiêu Cá Nhân — Chọn Công Nghệ

## Problem & Goal Summary

Bạn muốn xây dựng một ứng dụng theo dõi chi tiêu cá nhân nhưng chưa quyết định công nghệ phù hợp. Mục tiêu là chọn stack vừa phù hợp với kỹ năng hiện tại, vừa đủ mạnh để xây ra sản phẩm hoàn chỉnh — ghi chép thu/chi, phân loại, và xem báo cáo cơ bản.

## Scenarios & Solutions

### Scenario 1: Mobile-first với React Native + Expo
**Dành cho ai:** Biết JavaScript/React hoặc muốn học; muốn app chạy được cả iOS lẫn Android từ một codebase.

- **Stack:** React Native (Expo), SQLite cục bộ (expo-sqlite hoặc WatermelonDB), tùy chọn thêm Supabase nếu cần sync đám mây.
- **Điểm mạnh:** Một codebase ra cả hai nền tảng. Cộng đồng lớn, nhiều thư viện UI sẵn (React Native Paper, NativeWind). Expo giúp bắt đầu rất nhanh, không cần cài Xcode/Android Studio ngay.
- **Điểm yếu:** App native thuần (Swift/Kotlin) vẫn mượt hơn một chút; build phức tạp hơn khi cần native module.
- **Phù hợp khi:** Muốn app mobile thực sự dùng được, có kiến thức JS, sẵn sàng học React Native.

---

### Scenario 2: Web App với Next.js + PostgreSQL (hoặc SQLite)
**Dành cho ai:** Thích web hơn mobile; muốn chia sẻ link, dùng được trên máy tính.

- **Stack:** Next.js (App Router), Prisma ORM, PostgreSQL (Supabase free tier) hoặc SQLite (Turso cho edge), Tailwind CSS.
- **Điểm mạnh:** Deploy cực nhanh lên Vercel. Dễ thêm auth (NextAuth). Truy cập báo cáo/dashboard trên màn hình lớn rất tiện. Dễ mở rộng sau.
- **Điểm yếu:** Không phải native mobile — dùng qua browser trên điện thoại vẫn được nhưng trải nghiệm kém hơn app.
- **Phù hợp khi:** Dùng nhiều trên laptop, muốn web app chuẩn, biết React.

---

### Scenario 3: Flutter (Dart) — Cross-platform native
**Dành cho ai:** Muốn native mobile đẹp, hiệu năng cao, và sẵn sàng học Dart.

- **Stack:** Flutter, SQLite cục bộ (sqflite hoặc Drift), tùy chọn Firebase Firestore nếu cần sync.
- **Điểm mạnh:** UI mượt mà, hiệu năng gần native. Hot reload nhanh. Chạy được cả Android, iOS, và web. Google hỗ trợ dài hạn.
- **Điểm yếu:** Phải học Dart (không khó nhưng mất thời gian). Bundle size lớn hơn React Native.
- **Phù hợp khi:** Chưa chắc về JS, muốn app mobile chất lượng cao, không ngại học ngôn ngữ mới.

---

### Scenario 4: Siêu đơn giản — Google Sheets + Apps Script + PWA
**Dành cho ai:** Muốn ra sản phẩm dùng được trong 1–2 ngày; không ưu tiên học framework mới.

- **Stack:** Google Sheets làm database, Apps Script làm API backend, một trang web tĩnh đơn giản (HTML/JS thuần hoặc Vue) làm giao diện nhập liệu — deploy lên GitHub Pages.
- **Điểm mạnh:** Không cần server, không tốn tiền hosting, báo cáo/biểu đồ có sẵn trong Sheets. Triển khai cực nhanh.
- **Điểm yếu:** Không scale được; phụ thuộc Google; UX khó tinh chỉnh; không offline.
- **Phù hợp khi:** Muốn dùng ngay, chưa có thời gian học framework; hoặc làm MVP để test ý tưởng trước.

---

### Scenario 5: Mobile native với SwiftUI (iOS) hoặc Jetpack Compose (Android)
**Dành cho ai:** Chỉ cần một nền tảng, muốn trải nghiệm native tốt nhất, biết Swift hoặc Kotlin.

- **Stack:** SwiftUI + Core Data / SwiftData (iOS), hoặc Jetpack Compose + Room Database (Android).
- **Điểm mạnh:** Performance tốt nhất. Tích hợp sâu với OS (widget màn hình chính, Shortcuts, iCloud sync). Apple/Google hỗ trợ tốt.
- **Điểm yếu:** Chỉ chạy được một nền tảng. Cần học ngôn ngữ riêng. Thời gian phát triển lâu hơn cross-platform.
- **Phù hợp khi:** Chỉ dùng iPhone hoặc chỉ dùng Android; muốn app chất lượng cao nhất; có kinh nghiệm hoặc sẵn sàng đầu tư học.

## Key Considerations

1. **Nền tảng mục tiêu trước tiên:** Chỉ dùng điện thoại → mobile stack (RN, Flutter, Native). Dùng nhiều trên máy tính → Next.js web app. Cả hai → React Native hoặc Flutter.
2. **Kỹ năng hiện tại quyết định tốc độ:** Biết JS → React Native hoặc Next.js ra nhanh nhất. Chưa biết gì → Flutter (Dart) có tài liệu học rất tốt.
3. **Offline là yêu cầu thực tế:** App chi tiêu phải hoạt động được không có mạng. SQLite cục bộ (RN, Flutter, Native) đáp ứng tốt hơn giải pháp cloud-only.
4. **Bắt đầu không cần backend:** Lưu dữ liệu cục bộ trước, thêm sync đám mây sau khi cần. Đừng over-engineer từ đầu.
5. **MVP trước:** Dù chọn stack nào, bắt đầu với 3 màn hình — thêm giao dịch, danh sách, và tổng hợp theo tháng. Mở rộng sau.

## Recommended Approach

**React Native + Expo** là lựa chọn cân bằng nhất cho hầu hết người dùng:
- Ra được app thực trên cả iOS lẫn Android từ một codebase.
- Expo giúp bắt đầu trong vòng 10 phút mà không cần cấu hình phức tạp.
- Cộng đồng và tài nguyên học phong phú nhất trong nhóm cross-platform.
- SQLite cục bộ (expo-sqlite) đủ dùng cho cá nhân; thêm Supabase sau nếu muốn backup.

**Nếu chỉ dùng web hoặc laptop nhiều:** Next.js + Supabase là lựa chọn tốt hơn.

**Nếu muốn có ngay trong 1–2 ngày:** Google Sheets + Apps Script là shortcut hợp lý để test ý tưởng.

---
*Brainstorm lưu tại: `brainstorms/20261220224159_brainstorm.md`*

---
id: "20261225053708"
title: Trang quản lý task cá nhân — bản HTML + JS thuần
source: "20261219170552"
approach: Scenario 1 — một trang HTML + JS thuần, localStorage qua lớp lưu trữ nhỏ, xuất/nhập JSON
level: simple
status: active
---
# Plan: Trang quản lý task cá nhân — bản HTML + JS thuần

## Goal
Một trang mở lên là dùng được ngay để tự quản lý task: thêm task trong vài thao tác, có hạn chót, ưu tiên và bộ lọc, và dữ liệu không mất nhờ lưu cục bộ kèm sao lưu JSON.

## Approach
Recommended của brainstorm nêu Scenario 1 hoặc 2. Chưa biết bạn quen framework nào, nên chọn Scenario 1 (JS thuần): không cài gì, chạy offline, rẻ nhất và dễ đổi nhất. Lưu trữ nằm sau `getTasks`, `saveTask`, `deleteTask` để sau này đổi sang IndexedDB, PWA hoặc backend mà không sửa giao diện.
- Scenario 4 (Supabase/Firebase): loại ở bản này vì kéo theo đăng nhập, chỉ cần khi dùng nhiều thiết bị.
- Scenario 5 (Todoist/Notion): loại vì bạn muốn tự xây trang.

## Assumptions
- Dùng trên một thiết bị, một trình duyệt. Nếu sai (cần cả điện thoại): sau Phase 3 nâng lên PWA với IndexedDB (Scenario 3), chỉ thay phần bên trong `js/storage.js`.
- Viết bằng JS thuần. Nếu bạn muốn dùng hoặc học React/Vue: đổi sang Scenario 2 trước khi bắt đầu Phase 1; mô hình dữ liệu và các hàm lưu trữ giữ nguyên.
- Xem dạng danh sách. Nếu cần nhìn tiến độ: thêm Kanban (To do, Doing, Done) sau Phase 3, dùng lại trường `status`.
- Không nhắc việc theo giờ. Nếu cần: đó là việc riêng, đi cùng PWA (cần thông báo).
- Nhập JSON thay thế toàn bộ dữ liệu sau khi xác nhận, không gộp. Nếu cần gộp: thêm bước so khớp theo `id` trong T2.2.
- `localStorage` đủ cho số task cá nhân (brainstorm: vài trăm task). Nếu vượt: chuyển sang IndexedDB phía sau lớp lưu trữ.

## Scope
- **Làm:** thêm, sửa, xóa, đánh dấu hoàn thành; ghi chú; hạn chót; mức ưu tiên; tìm kiếm; lọc và sắp xếp; xuất và nhập JSON; kiểm tra đầu vào; hiển thị ghi chú an toàn.
- **Để sau:** nhãn hoặc dự án, kéo thả sắp xếp (trường `order`), Kanban, xem lịch, task con, task lặp lại, nhắc việc, PWA, đồng bộ nhiều thiết bị, đăng nhập.

## Steps
### Phase 1: Danh sách task cơ bản — thêm, sửa, xóa, hoàn thành, còn nguyên sau khi tải lại
- [ ] **T1.1 Lớp lưu trữ localStorage** (S)
  - **Mục tiêu:** gom mọi thao tác đọc/ghi vào `getTasks`, `saveTask`, `deleteTask` để giao diện không gọi `localStorage` trực tiếp, làm đường lui khi đổi nơi lưu.
  - **File:** `js/storage.js` (dự kiến)
  - **Nghiệm thu:**
    - Trong console: `saveTask({title: "a"})`, tải lại trang, `getTasks()` trả về task đó với `id` và `createdAt`.
    - `deleteTask(id)` rồi tải lại: task không còn trong `getTasks()`.
    - `grep -n localStorage js/*.js` chỉ ra kết quả trong `js/storage.js`.
- [ ] **T1.2 Trang khung và hiển thị danh sách** (S)
  - **Mục tiêu:** có trang mở trực tiếp trong trình duyệt và hiện các task đang lưu.
  - **File:** `index.html`, `css/style.css`, `js/app.js` (dự kiến)
  - **Nghiệm thu:**
    - Mở `index.html` bằng đúng đường dẫn file (không chạy server) trên Chrome và Firefox: trang hiện, console không có lỗi.
    - Chưa có task: hiện dòng "Chưa có task".
    - Có task lưu sẵn từ T1.1: hiện đúng tiêu đề, task chưa hoàn thành đứng trước.
  - **Phụ thuộc:** T1.1
- [ ] **T1.3 Thêm task nhanh, có kiểm tra đầu vào** (S)
  - **Mục tiêu:** thêm task chỉ bằng gõ tiêu đề và Enter, chặn dữ liệu rác ngay từ đầu.
  - **File:** `js/app.js`, `js/validate.js` (dự kiến)
  - **Nghiệm thu:**
    - Gõ tiêu đề, nhấn Enter: task hiện ngay trong danh sách, ô nhập được xóa và vẫn giữ con trỏ.
    - Tiêu đề rỗng hoặc chỉ có khoảng trắng: không thêm, hiện thông báo lỗi cạnh ô nhập.
    - Tiêu đề dài hơn giới hạn đặt trong `js/validate.js`: không thêm, thông báo nêu giới hạn.
  - **Phụ thuộc:** T1.2
- [ ] **T1.4 Sửa, xóa có xác nhận, đánh dấu hoàn thành** (M)
  - **Mục tiêu:** đủ vòng đời một task, kể cả ghi chú.
  - **File:** `js/app.js`, `css/style.css` (dự kiến)
  - **Nghiệm thu:**
    - Sửa tiêu đề và ghi chú, tải lại trang: nội dung mới vẫn còn; sửa thành tiêu đề rỗng bị từ chối như T1.3.
    - Bấm xóa hiện hộp xác nhận; chọn Hủy thì task còn, chọn Đồng ý thì task mất và không quay lại sau khi tải lại.
    - Tick hoàn thành: task đổi kiểu hiển thị (gạch ngang hoặc mờ), trạng thái còn sau khi tải lại, bỏ tick được.
  - **Phụ thuộc:** T1.3
- [ ] **T1.5 Hiển thị ghi chú an toàn** (S)
  - **Mục tiêu:** không cho nội dung task chạy như HTML hay script khi hiển thị.
  - **File:** `js/app.js` (dự kiến)
  - **Nghiệm thu:**
    - Tạo task có tiêu đề và ghi chú `<img src=x onerror=alert(1)>`: hiện nguyên chuỗi dạng chữ, không bật hộp alert.
    - `grep -n innerHTML js/*.js` không có chỗ nào gán nội dung task (chỉ dùng `textContent` hoặc tạo phần tử).
  - **Phụ thuộc:** T1.4

### Phase 2: Không mất dữ liệu — sao lưu, khôi phục, chịu được dữ liệu hỏng
- [ ] **T2.1 Xuất JSON** (S)
  - **Mục tiêu:** tải toàn bộ task về một file để giữ bản sao ngoài trình duyệt.
  - **File:** `js/backup.js`, `index.html` (dự kiến)
  - **Nghiệm thu:**
    - Bấm "Xuất": tải về một file `.json`, tên có ngày xuất.
    - Mở file bằng trình soạn thảo: có đủ mọi task với đủ các trường của mô hình dữ liệu, kèm trường phiên bản định dạng.
  - **Phụ thuộc:** T1.1
- [ ] **T2.2 Nhập JSON có kiểm tra** (M)
  - **Mục tiêu:** khôi phục từ file đã xuất mà không phá dữ liệu đang có khi file sai.
  - **File:** `js/backup.js`, `js/validate.js` (dự kiến)
  - **Nghiệm thu:**
    - Xuất file, xóa dữ liệu trang trong DevTools (Application > Local Storage), nhập lại file: danh sách giống hệt trước khi xóa.
    - Nhập file không phải JSON, hoặc JSON thiếu `title`: bị từ chối với thông báo, danh sách hiện có không đổi.
    - Trước khi thay thế, hiện hộp xác nhận nêu số task sẽ bị thay; chọn Hủy thì không đổi gì.
  - **Phụ thuộc:** T2.1
- [ ] **T2.3 Xử lý dữ liệu lưu bị hỏng** (S)
  - **Mục tiêu:** khi `localStorage` chứa dữ liệu đọc không được, trang vẫn mở và không ghi đè mất bản cũ.
  - **File:** `js/storage.js` (dự kiến)
  - **Nghiệm thu:**
    - Sửa tay giá trị lưu trong DevTools thành chuỗi không phải JSON, tải lại: trang không trắng, hiện cảnh báo dữ liệu hỏng.
    - Sau cảnh báo, chuỗi gốc vẫn còn (giữ ở một key sao lưu riêng) cho đến khi bạn chủ động xóa.
  - **Phụ thuộc:** T1.1

### Phase 3: Sắp xếp công việc — hạn chót, ưu tiên, tìm và lọc
- [ ] **T3.1 Thêm hạn chót và mức ưu tiên** (M)
  - **Mục tiêu:** mỗi task có `dueDate` và `priority` để biết việc nào làm trước.
  - **File:** `js/app.js`, `js/validate.js`, `index.html` (dự kiến)
  - **Nghiệm thu:**
    - Đặt hạn chót và ưu tiên (cao, vừa, thấp) khi thêm hoặc sửa; tải lại vẫn còn.
    - Ngày không hợp lệ bị từ chối; để trống hạn chót được chấp nhận.
    - Task quá hạn chưa hoàn thành hiện khác biệt rõ (màu hoặc nhãn "Quá hạn").
  - **Phụ thuộc:** T1.4
- [ ] **T3.2 Tìm kiếm theo tiêu đề và ghi chú** (S)
  - **Mục tiêu:** tìm nhanh một task khi danh sách dài.
  - **File:** `js/app.js` (dự kiến)
  - **Nghiệm thu:**
    - Gõ một từ: chỉ còn task có từ đó trong tiêu đề hoặc ghi chú, không phân biệt hoa thường.
    - Xóa ô tìm: danh sách đầy đủ trở lại.
  - **Phụ thuộc:** T1.2
- [ ] **T3.3 Lọc và sắp xếp** (M)
  - **Mục tiêu:** xem riêng việc chưa xong, việc ưu tiên cao, và xếp theo hạn chót.
  - **File:** `js/app.js`, `index.html` (dự kiến)
  - **Nghiệm thu:**
    - Lọc theo trạng thái (tất cả, chưa xong, đã xong) và theo ưu tiên; kết hợp được với ô tìm của T3.2.
    - Sắp xếp theo hạn chót gần nhất hoặc theo ưu tiên; task không có hạn chót nằm cuối.
    - Bộ lọc và cách sắp xếp đang chọn còn nguyên sau khi tải lại.
  - **Phụ thuộc:** T3.1, T3.2
- [ ] **T3.4 Kiểm tra sao lưu với trường mới** (S)
  - **Mục tiêu:** bảo đảm file xuất từ Phase 2 vẫn nhập được sau khi thêm `dueDate` và `priority`.
  - **File:** `js/backup.js`, `js/validate.js` (dự kiến)
  - **Nghiệm thu:**
    - Nhập một file xuất trước Phase 3 (không có `dueDate`, `priority`): thành công, task nhận ưu tiên mặc định và không có hạn chót.
    - Xuất rồi nhập lại sau Phase 3: hạn chót và ưu tiên giữ nguyên.
  - **Phụ thuộc:** T2.2, T3.1

## Risks & Checks
- Xóa dữ liệu trình duyệt hoặc dùng cửa sổ ẩn danh làm mất task → T2.1, T2.2 sao lưu; không dùng trang ở chế độ ẩn danh.
- Nội dung task chạy như HTML → T1.5.
- Mở bằng đường dẫn file: Chrome chặn `<script type="module">` khi mở qua `file://` → dùng thẻ `<script>` thường theo thứ tự, kiểm tra trong T1.2; nếu muốn dùng module thì chạy qua một server tĩnh cục bộ.
- Phạm vi phình (task con, lặp lại, nhắc việc) → giữ ở **Để sau** đến khi Phase 3 xong và bạn đã dùng thật một thời gian.

## Done when
- Mở `index.html` không cần cài gì: thêm task bằng gõ tiêu đề và Enter; sửa, xóa có xác nhận, hoàn thành đều còn sau khi tải lại.
- Xuất, xóa dữ liệu trang, nhập lại: danh sách khôi phục đủ, kể cả hạn chót và ưu tiên.
- Tìm, lọc và sắp xếp cho kết quả đúng trên một danh sách thử có task quá hạn, task không có hạn chót và đủ ba mức ưu tiên.
- Mọi điều nghiệm thu của T1.1 đến T3.4 đã được đánh dấu.

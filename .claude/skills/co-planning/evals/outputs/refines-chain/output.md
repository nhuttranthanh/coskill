---
id: 20261224164236
title: Trang quản lý task cá nhân (HTML + JS thuần + localStorage)
source: 20261219170552
approach: Scenario 1 — một trang HTML + JS thuần, lưu localStorage qua lớp lưu trữ nhỏ, có xuất/nhập JSON
level: simple
status: active
---
# Plan: Trang quản lý task cá nhân (HTML + JS thuần + localStorage)

## Goal
Một trang web mở lên là dùng được ngay để tự quản lý task của riêng bạn: thêm task trong vài giây, lọc theo hạn chót và mức ưu tiên, và không mất dữ liệu nhờ sao lưu JSON.

## Approach
Theo Recommended Approach của brainstorm: lưu bằng `localStorage` sau một lớp lưu trữ nhỏ, có xuất/nhập JSON. Trong "Scenario 1 hoặc 2", plan chọn **Scenario 1** (JS thuần) vì không cần cài đặt, không phụ thuộc framework, và lớp lưu trữ tách riêng giúp chuyển sang Scenario 2 hoặc 3 sau mà không viết lại logic dữ liệu.
- Scenario 4 (Supabase/Firebase): để sau, vì kéo theo đăng nhập (sẽ là complex) trong khi hiện chỉ có một người dùng.
- Scenario 5 (Todoist/Notion): loại, vì yêu cầu là tự tạo trang.

## Assumptions
- Chỉ dùng trên một thiết bị, một trình duyệt. Nếu sai: thêm Phase PWA (Scenario 3, IndexedDB) hoặc backend (Scenario 4); chỉ thay phần trong `storage.js`.
- Kiểu xem chính là danh sách. Nếu bạn cần Kanban ngay: đưa Phase 3 lên trước Phase 2.
- Không cần nhắc việc theo giờ. Nếu sai: cần thông báo của trình duyệt, nên làm cùng PWA, tách thành plan riêng.
- Dùng JS thuần, không framework. Nếu bạn muốn React/Vue (Scenario 2): giữ nguyên mô hình dữ liệu và `storage.js`, chỉ viết lại phần giao diện.
- Mục tiêu là tự xây để dùng. Nếu chỉ cần dùng ngay: Todoist/Notion (Scenario 5) rẻ hơn plan này.

## Scope
- **Làm:** thêm/sửa/xóa/đánh dấu hoàn thành; hạn chót, mức ưu tiên, nhãn; tìm kiếm, lọc, sắp xếp; xuất/nhập JSON; Kanban nếu thấy cần sau Phase 2.
- **Để sau:** đồng bộ nhiều thiết bị, đăng nhập, nhắc việc, task con, task lặp lại, kéo thả sắp xếp thứ tự, xem theo lịch.

## Steps
### Phase 1: Danh sách task dùng được hằng ngày, có sao lưu
- [ ] Định nghĩa mô hình task `id, title, note, status, priority, dueDate, tags, createdAt, order` — xong khi: có một hàm tạo task mặc định và một task mẫu đúng các trường này (S)
- [ ] Viết lớp lưu trữ `storage.js` với `getTasks`, `saveTask`, `deleteTask` dùng `localStorage`; giao diện không gọi `localStorage` trực tiếp — xong khi: tìm `localStorage` trong code chỉ thấy trong `storage.js`, và dữ liệu còn nguyên sau khi tải lại trang (S)
- [ ] Trang `index.html` hiển thị danh sách và form thêm task — xong khi: gõ tiêu đề rồi Enter là task xuất hiện ngay trong danh sách (S)
- [ ] Sửa, xóa có xác nhận, đánh dấu hoàn thành — xong khi: cả ba thao tác chạy được và còn nguyên sau khi tải lại trang (M)
- [ ] Kiểm tra đầu vào và chống chèn HTML — xong khi: tiêu đề rỗng hoặc quá dài bị từ chối kèm thông báo, và ghi chú chứa `<script>` hiển thị dưới dạng chữ, không chạy (S)
- [ ] Xuất và nhập JSON (file có trường `version`) — xong khi: xuất file, xóa dữ liệu trình duyệt, nhập lại thì danh sách giống hệt trước; file sai định dạng bị từ chối và dữ liệu hiện có không bị ghi đè (M)

### Phase 2: Tổ chức công việc — hạn chót, ưu tiên, nhãn, lọc
- [ ] Thêm hạn chót, mức ưu tiên, nhãn vào form và danh sách — xong khi: đặt được cả ba trường, ngày không hợp lệ bị từ chối, và giá trị hiển thị đúng trên mỗi task (M)
- [ ] Bộ lọc theo trạng thái, mức ưu tiên, nhãn — xong khi: chọn từng bộ lọc chỉ còn task khớp, bỏ lọc thì hiện lại đủ (M)
- [ ] Tìm kiếm theo tiêu đề và ghi chú — xong khi: gõ một từ chỉ còn task chứa từ đó (S)
- [ ] Sắp xếp theo hạn chót, mức ưu tiên, ngày tạo — xong khi: đổi kiểu sắp xếp thì thứ tự đổi đúng, task không có hạn chót nằm cuối khi sắp theo hạn chót (S)
- [ ] Đánh dấu task quá hạn — xong khi: task có hạn chót trước hôm nay và chưa xong được làm nổi bật (S)
- [ ] Cập nhật xuất/nhập JSON cho các trường mới — xong khi: file xuất ở Phase 1 vẫn nhập được (trường thiếu nhận giá trị mặc định) (S)

### Phase 3 (chỉ làm nếu sau Phase 2 thấy cần): Xem dạng Kanban
- [ ] Chế độ xem Kanban với ba cột To do, Doing, Done theo `status` — xong khi: chuyển qua lại giữa danh sách và Kanban mà không mất bộ lọc đang chọn (M)
- [ ] Chuyển task giữa các cột bằng nút (chưa kéo thả) — xong khi: bấm chuyển thì task sang cột mới và còn đúng sau khi tải lại trang (S)
- [ ] Đếm số task mỗi cột — xong khi: số trên tiêu đề cột khớp số thẻ trong cột (S)

## Risks & Checks
- Dữ liệu `localStorage` mất khi xóa dữ liệu trình duyệt hoặc dùng chế độ ẩn danh → nút xuất JSON ở Phase 1; nên xuất định kỳ. Thông báo cho bạn khi trình duyệt không cho ghi.
- `localStorage` có giới hạn dung lượng (brainstorm ước tính đủ cho vài trăm task) → nếu ghi lỗi do đầy thì báo lỗi thay vì mất im lặng; khi vượt, chuyển `storage.js` sang IndexedDB.
- Đổi mô hình dữ liệu làm hỏng file sao lưu cũ → trường `version` và giá trị mặc định khi nhập, kiểm tra ở task cuối Phase 2.

## Done when
- Dùng được hằng ngày trên một trình duyệt: thêm, sửa, xóa, hoàn thành, lọc, tìm, sắp xếp đều chạy và còn nguyên sau khi tải lại trang.
- Xuất rồi nhập lại JSON trên trình duyệt đã xóa dữ liệu cho ra đúng danh sách cũ.
- Chỉ `storage.js` chạm tới `localStorage`.

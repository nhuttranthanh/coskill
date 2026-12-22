# Fix Bug: TypeError: cannot read property of undefined at line 42

## Vấn đề

Lỗi `TypeError: cannot read property of undefined` xảy ra khi bạn cố gắng truy cập thuộc tính (property) của một giá trị là `undefined`. Ví dụ: `undefined.name` hoặc `undefined.length`.

## Nguyên nhân phổ biến

1. **Biến chưa được khởi tạo** — biến được khai báo nhưng chưa gán giá trị.
2. **Hàm trả về `undefined`** — bạn dùng kết quả của hàm mà không kiểm tra.
3. **Truy cập phần tử mảng không tồn tại** — ví dụ `arr[10]` khi mảng chỉ có 5 phần tử.
4. **Dữ liệu từ API chưa load xong** — component render trước khi data về.
5. **Tên thuộc tính sai chính tả** — `user.adress` thay vì `user.address`.

## Cách fix

### 1. Kiểm tra trước khi truy cập

```javascript
// Trước (lỗi)
const name = user.profile.name;

// Sau (an toàn)
const name = user && user.profile && user.profile.name;
// Hoặc dùng optional chaining (ES2020+)
const name = user?.profile?.name;
```

### 2. Dùng optional chaining `?.`

```javascript
// Thay vì
const city = data.address.city;  // lỗi nếu address là undefined

// Dùng
const city = data?.address?.city;  // trả về undefined thay vì throw error
```

### 3. Dùng nullish coalescing `??` để có giá trị mặc định

```javascript
const city = data?.address?.city ?? 'Không rõ';
```

### 4. Kiểm tra dữ liệu API trước khi render

```javascript
// React example
if (!data) return <Loading />;
return <div>{data.name}</div>;
```

## Để fix chính xác hơn

Mình cần xem đoạn code tại **line 42** để xác định chính xác biến nào đang là `undefined`. Bạn có thể chia sẻ:

1. Đoạn code xung quanh line 42 (khoảng 5–10 dòng)
2. Stack trace đầy đủ của lỗi
3. Dữ liệu đang được xử lý tại thời điểm đó

Với thông tin đó mình có thể đưa ra fix cụ thể và chính xác hơn.

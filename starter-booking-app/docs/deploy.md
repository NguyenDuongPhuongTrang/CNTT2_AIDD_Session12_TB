# Hướng dẫn triển khai & phát hành (`docs/deploy.md`)

Ứng dụng **Đặt phòng họp** dùng một máy chủ Node.js duy nhất (`server/index.js`) phục vụ cả REST API (`/api/*`) lẫn bản build giao diện tĩnh từ thư mục `dist/` (tạo bởi `npm run build`). CSDL sử dụng `node:sqlite` tích hợp sẵn trong Node.js (`>= 22.13.0`).

## 1. Biến môi trường

- `PORT`: Cổng lắng nghe của máy chủ (mặc định `5191`).
- `DB_PATH`: Đường dẫn tệp SQLite (mặc định `server/data.db`).

> **Lưu ý bảo mật:** Không lưu khóa, mật khẩu hoặc token vào repo. Tệp `server/*.db` đã được đưa vào `.gitignore`.

## 2. Chạy và kiểm tra ở máy local

```bash
npm ci
npm test
npm run build
npm start
```

Mở trình duyệt tại `http://localhost:5191` và kiểm tra endpoint sức khỏe `http://localhost:5191/api/health` trả `{"ok":true}`.

## 3. Đưa lên mạng (ví dụ Render / Railway / Fly.io)

1. Tạo một dịch vụ Web Service từ repo GitHub (nhánh `main` hoặc tag phát hành `v0.2`).
2. Cấu hình môi trường:
   - Phiên bản Node.js: `>= 22.13.0` (theo `package.json`).
   - Build Command: `npm ci && npm run build`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
   - Biến môi trường tùy chọn: `DB_PATH=/var/data/data.db` (nếu gắn persistent disk để giữ dữ liệu giữa các lần deploy).
3. Kiểm tra sau khi deploy:
   - Mở URL bản chạy thật, kiểm tra các màn `Đặt phòng`, `Phòng họp`, `Lịch của tôi`.
   - Kiểm tra dữ liệu cũ và thử các trường hợp đổi giờ hợp lệ + bị từ chối.

## 4. Quay lại bản 0.1 (Rollback)

```bash
git checkout v0.1
npm ci
npm run build
npm start
```

Vì bản 0.2 **không thay đổi schema CSDL** (`rooms`, `bookings`), tệp SQLite hiện tại tương thích trực tiếp khi quay lại tag `v0.1`.

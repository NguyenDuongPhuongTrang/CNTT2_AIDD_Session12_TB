# Bảng kiểm bản 0.2 (`docs/evidence/verification.md`)

- **Link chạy ở máy:** `http://127.0.0.1:5191` (chạy bằng `npm start` với bản build `dist/`)
- **Link chạy trên mạng:** Chưa triển khai (cần cấu hình theo `docs/deploy.md`, hoặc quay video chạy `npm start` kèm lý do nếu không deploy online)
- **Commit gắn tag `v0.2`:** Chờ gắn sau khi hoàn tất bấm kiểm trên trình duyệt và xác nhận phát hành

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1 (`8e97d72` → `c922c08`) | `reschedules a valid booking in place and updates room slots` (`404 !== 200`); `rejects reschedule when endTime is not after startTime` (`404 !== 400`); `rejects reschedule when date or time format is invalid or missing` (`404 !== 400`); `returns 404 when rescheduling a non-existent booking` (`'Không tìm thấy' !== 'Không tìm thấy lịch đặt'` sau khi siết assertion vì bản chạy đầu rơi vào fallback 404 chung). Chi tiết: `docs/evidence/red-1.txt` | **12/12 pass** (`docs/evidence/green-1.txt`) | Trống |
| Task 2 (`b8aa412` → `248cb4f`) | `rejects rescheduling a cancelled booking` (`200 !== 409`); `rejects rescheduling a booking that has already started` (`200 !== 409`); `rejects rescheduling a future booking to a past date or time` (`200 !== 400`); `rejects rescheduling into a slot overlapping another active booking in the same room` (`200 !== 409`). Ghi chú: 3 test ca biên (tự chồng giờ, vào khung đã hủy, không đổi buổi khác trong chuỗi) xanh sẵn làm test hồi quy. Chi tiết: `docs/evidence/red-2.txt` | **19/19 pass** (`docs/evidence/green-2.txt`) | Trống |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Bỏ kiểm tra `if (existing.status !== 'booked')` (không đổi giờ lịch đã hủy) trong `server/index.js` | `rejects rescheduling a cancelled booking` trượt (`200 !== 409`, 18 pass / 1 fail). Chi tiết: `docs/evidence/mutation-check.txt` | Đã khôi phục bằng `git restore server/index.js`; `git diff server/index.js` trống |

## Thử trên trình duyệt

> Lưu ý: Browser subagent không kết nối được Chrome vì chưa bật remote debugging (`DevToolsActivePort` ENOENT). Máy chủ đang chạy sẵn tại `http://127.0.0.1:5191` để bạn tự bấm kiểm (hoặc bật `chrome://inspect/#remote-debugging` để mình chạy lại tự động).

| Tiêu chí | Ở máy (`http://127.0.0.1:5191`) | Trên mạng |
|---|---|---|
| AC-1: Đổi giờ hợp lệ (`Họp thiết kế`: `10/01/2027 · 09:00–10:00` → `11/01/2027 · 14:00–15:30`), tải lại vẫn còn, `Phòng họp` cập nhật khung giờ | Chờ kiểm | Chưa deploy |
| AC-2: Giờ kết thúc `<=` giờ bắt đầu (`15:00–15:00`) bị báo lỗi `Giờ kết thúc phải sau giờ bắt đầu` | Chờ kiểm | Chưa deploy |
| AC-3: Hủy một lịch → thẻ `Đã hủy` không còn nút `Đổi giờ` (và không còn `Hủy lịch`) | Chờ kiểm | Chưa deploy |
| AC-4: Bấm `Đổi giờ` ở lịch mẫu đã bắt đầu (`Họp nhóm tuần`, `14/12/2026`) → báo lỗi `Không thể đổi giờ lịch đã bắt đầu` | Chờ kiểm | Chưa deploy |
| AC-5: Đổi trùng giờ với lịch khác cùng phòng → báo lỗi `Phòng đã có người đặt trong giờ này` | Chờ kiểm | Chưa deploy |
| AC-6: Đổi sang ngày đã qua (`02/01/2020`) báo lỗi `Không thể đổi lịch sang thời điểm đã qua`; bấm `Quay lại` giữ nguyên lịch cũ | Chờ kiểm | Chưa deploy |
| Tuân thủ `AGENTS.md`: màu `#b3121b`, ngày `DD/MM/YYYY`, card layout (không `<table>`), mobile (`<= 600px`) không tràn ngang | Chờ kiểm | Chưa deploy |

## Dữ liệu từ bản 0.1

- Không thay đổi schema SQLite (`rooms`, `bookings` giữ nguyên cột).
- Máy chủ kiểm thử `http://127.0.0.1:5191` dùng tệp DB tạm riêng, tự seed dữ liệu bản 0.1 (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`, `Họp nhóm tuần` `14/12/2026`, `Demo cho khách` `15/12/2026`, `Phỏng vấn` `14/12/2026`) mà không đụng tới `server/data.db`.
- Xác nhận API: đã qua 19/19 test trên SQLite tạm; xác nhận hiển thị trực tiếp trên trình duyệt: chờ bấm kiểm cùng bảng trên.

## Cách quay lại bản 0.1

```bash
git checkout v0.1
npm ci
npm run build
npm start
```

Bản 0.2 không đổi schema CSDL nên tệp SQLite hiện tại tương thích ngược hoàn toàn với tag `v0.1`.

# Changelog

## v0.2 — 2026-12-29

### Lý do chọn tính năng
Bản 0.1 đã có sẵn tính năng hủy lịch (`PATCH /api/bookings/:id/cancel`). Theo yêu cầu bài tập Session 12, bản 0.2 bổ sung tính năng cùng kiểu là **Đổi giờ lịch** (`reschedule-booking`) cho từng buổi đã đặt.

### Thay đổi
- **API `PATCH /api/bookings/:id`:**
  - Cho phép cập nhật `date`, `startTime`, `endTime` ngay trên bản ghi cũ (giữ nguyên `id`, `roomId`, `owner`, `title`, `status`, `seriesId`).
  - Kiểm tra dữ liệu đầu vào (`YYYY-MM-DD` hợp lệ trên lịch, `HH:MM` hợp lệ, `endTime > startTime`, trả `400`).
  - Trả `404` (`Không tìm thấy lịch đặt`) khi ID không tồn tại.
  - Từ chối đổi giờ lịch đã hủy (`409`, `Không thể đổi giờ lịch đã hủy`).
  - Từ chối đổi giờ lịch đã bắt đầu (`409`, `Không thể đổi giờ lịch đã bắt đầu`).
  - Từ chối đổi sang thời điểm đích đã qua (`400`, `Không thể đổi lịch sang thời điểm đã qua`).
  - Từ chối đổi sang khung giờ trùng với lịch khác đang `booked` cùng phòng (`409`, `Phòng đã có người đặt trong giờ này`); tự loại trừ chính bản ghi đang sửa (`id != bookingId`) và bỏ qua lịch đã hủy.
- **Giao diện `Lịch của tôi`:**
  - Thêm nút `Đổi giờ` trên các thẻ `Đã đặt` (ẩn trên thẻ `Đã hủy`).
  - Thêm hộp thoại tiếng Việt `Đổi giờ lịch` dùng `DateField` (`DD/MM/YYYY`), ô `Từ`/`Đến`, nút `Quay lại` và nút chính `Lưu thay đổi` (`#b3121b`).
  - Hiển thị thông báo lỗi ngay trong hộp thoại khi bị từ chối và thông báo `Đã đổi giờ lịch` khi thành công.
- **Kiểm thử & bằng chứng:**
  - Thêm `tests/reschedule-booking.test.js` (11 test mới; tổng cộng **19/19** test qua).
  - Lưu đầy đủ kế hoạch, kết quả đỏ/xanh (`docs/evidence/red-*.txt`, `docs/evidence/green-*.txt`), kiểm tra bỏ quy tắc (`docs/evidence/mutation-check.txt`), bảng kiểm (`docs/evidence/verification.md`) và nhật ký giao việc (`docs/delegation-log.md`).

### Dữ liệu & tương thích ngược
- Không đổi schema SQLite; toàn bộ dữ liệu từ bản 0.1 vẫn giữ nguyên và dùng được.

## v0.1 — Baseline

- Đặt phòng đơn lẻ và lặp hằng tuần (`2`–`12` tuần), xử lý trùng lịch một phần/toàn bộ.
- Xem danh sách phòng theo ngày (`Phòng họp`) và danh sách lịch của `Nam` (`Lịch của tôi`).
- Hủy lịch bằng đổi trạng thái (`booked` → `cancelled`) có hộp thoại xác nhận tiếng Việt.

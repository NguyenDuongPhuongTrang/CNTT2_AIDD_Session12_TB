# Kế hoạch bản 0.2: Đổi giờ lịch (`reschedule-booking`)

## 1. Lý do chọn tính năng

Ứng dụng bản 0.1 (`starter-booking-app`) đã có sẵn tính năng **Hủy lịch** (`PATCH /api/bookings/:id/cancel`, đổi trạng thái sang `cancelled` kèm hộp thoại xác nhận bằng tiếng Việt cho lịch đơn và lịch lặp).

Theo yêu cầu đề bài: *"Nếu app đã có tính năng này, chọn việc cùng kiểu (đổi giờ lịch, sửa khoản chi, gia hạn mượn) và ghi rõ lý do."* Vì vậy, bản 0.2 bổ sung tính năng **Đổi giờ lịch** (đổi ngày và khung giờ của một lịch đã đặt). Tính năng này thao tác trực tiếp trên dữ liệu đang có, giải phóng/chiếm lại khung giờ phòng họp, và có đầy đủ các quy tắc từ chối rõ ràng.

> Lưu ý phạm vi: Bản 0.2 chỉ đổi ngày/giờ cho **từng buổi riêng lẻ** (không đổi hàng loạt cả chuỗi lặp, không đổi phòng, không đổi tiêu đề, đúng với phạm vi out-of-scope của `docs/specs/weekly-booking.md`).

---

## 2. Tiêu chí nghiệm thu (Acceptance Criteria)

1. **AC-1 — Đổi giờ lịch hợp lệ (thành công):**
   - **Làm gì:** Đặt một lịch `"Họp thiết kế"` tại `Phòng Sen` ngày `10/01/2027 · 09:00–10:00`. Vào màn `Lịch của tôi`, bấm `Đổi giờ` trên thẻ đó, sửa thành `11/01/2027 · 14:00–15:30`, bấm `Lưu thay đổi`.
   - **Thấy gì:** API trả `200`, giao diện báo `Đã đổi giờ lịch`. Thẻ vẫn giữ nguyên tiêu đề, phòng, trạng thái `Đã đặt` và cập nhật thành `11/01/2027 · 14:00–15:30` (không tạo dòng mới, không xóa dòng cũ). Tải lại trang vẫn giữ giờ mới. Ở màn `Phòng họp`, ngày `10/01/2027` không còn khung `09:00–10:00 đã đặt`, còn ngày `11/01/2027` hiển thị `14:00–15:30 đã đặt`.

2. **AC-2 — Từ chối: Giờ kết thúc không sau giờ bắt đầu hoặc dữ liệu thiếu/sai định dạng:**
   - **Làm gì:** Bấm `Đổi giờ` trên lịch `"Họp thiết kế"`, sửa giờ thành `15:00–15:00` (hoặc `16:00–15:00`) rồi bấm `Lưu thay đổi`; hoặc gửi API `PATCH /api/bookings/:id` với ngày sai định dạng (`11-01-2027`, `2027-02-31`) hoặc thiếu trường.
   - **Thấy gì:** API trả `400` với thông báo lỗi (`Giờ kết thúc phải sau giờ bắt đầu` hoặc `Thông tin chưa hợp lệ`), giao diện báo lỗi ngay trong hộp thoại, dữ liệu trong CSDL không đổi.

3. **AC-3 — Từ chối: Không đổi giờ lịch đã hủy:**
   - **Làm gì:** Hủy một lịch để trạng thái thành `Đã hủy`. Kiểm tra thẻ đó trên `Lịch của tôi` không có nút `Đổi giờ`. Gọi trực tiếp API `PATCH /api/bookings/:id` với ngày/giờ tương lai hợp lệ.
   - **Thấy gì:** API trả `409` với lỗi `Không thể đổi giờ lịch đã hủy`. Thẻ vẫn giữ trạng thái `Đã hủy` và ngày/giờ cũ.

4. **AC-4 — Từ chối: Không đổi giờ lịch đã bắt đầu:**
   - **Làm gì:** Bấm `Đổi giờ` trên một lịch có thời điểm bắt đầu trước thời điểm hiện tại (ví dụ lịch mẫu bản 0.1 `Họp nhóm tuần` ngày `14/12/2026 · 09:00–10:00` khi ngày hiện tại là `29/12/2026`), nhập ngày/giờ mới trong tương lai rồi bấm `Lưu thay đổi` (hoặc gọi API với lịch ngày `2020-01-01`).
   - **Thấy gì:** API trả `409` với lỗi `Không thể đổi giờ lịch đã bắt đầu`. Giao diện hiển thị lỗi rõ ràng trong hộp thoại, lịch trong CSDL giữ nguyên ngày/giờ cũ. *(Nút `Đổi giờ` vẫn hiển thị ở thẻ `Đã đặt` để người dùng có thể bấm và xác nhận thông báo từ chối ngay trên giao diện.)*

5. **AC-5 — Từ chối: Không đổi sang khung giờ trùng lịch khác cùng phòng:**
   - **Làm gì:** Có 2 lịch `Đã đặt` tại `Phòng Sen` ngày `12/01/2027`: lịch A (`09:00–10:00`) và lịch B (`11:00–12:00`). Bấm `Đổi giờ` ở lịch A, sửa thành `11:30–12:30` cùng ngày `12/01/2027`, bấm `Lưu thay đổi`.
   - **Thấy gì:** API trả `409` với lỗi `Phòng đã có người đặt trong giờ này`. Lịch A giữ nguyên `09:00–10:00`.
   - **Biên liên quan:** Nếu đổi lịch A từ `09:00–10:00` sang `09:30–10:30` (không trùng ai khác), hệ thống **chấp nhận** `200` vì không được tự xung đột với chính mình (`id != bookingId`).

6. **AC-6 — Từ chối: Thời điểm đích đã qua & lịch không tồn tại; hủy bỏ thao tác đổi:**
   - **Làm gì:** Đổi một lịch tương lai sang `02/01/2020 · 09:00–10:00`; gọi `PATCH /api/bookings/999999`; hoặc bấm `Đổi giờ` trên UI rồi bấm `Quay lại`.
   - **Thấy gì:** Đổi sang thời điểm đã qua trả `400` (`Không thể đổi lịch sang thời điểm đã qua`); lịch không tồn tại trả `404` (`Không tìm thấy lịch đặt`); bấm `Quay lại` đóng hộp thoại và giữ nguyên lịch cũ.

---

## 3. Bảo toàn dữ liệu đang có & tuân thủ `AGENTS.md`

- **Không thay đổi schema CSDL:** Giữ nguyên bảng `rooms` và `bookings` (`id`, `room_id`, `owner`, `title`, `date`, `start_time`, `end_time`, `status`, `series_id`). Thao tác đổi giờ chỉ chạy `UPDATE bookings SET date = ?, start_time = ?, end_time = ? WHERE id = ?`.
- **Không làm mất dữ liệu bản 0.1:** Mọi bản ghi tạo từ bản 0.1 (kể cả lịch mẫu, lịch lặp có `series_id`, lịch đã hủy) vẫn đọc/hiển thị bình thường.
- **Đổi giờ 1 buổi trong chuỗi lặp:** Chỉ cập nhật dòng có đúng `id` được chọn, không ảnh hưởng các buổi khác có cùng `series_id`.
- **Tuân thủ `AGENTS.md`:**
  - Giữ điều hướng 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`).
  - Màu `#b3121b` cho nút hành động chính (`Lưu thay đổi`).
  - Ngày hiển thị trên giao diện dạng `DD/MM/YYYY` (dùng `DateField` và `formatDateVN`), dữ liệu API dùng `YYYY-MM-DD`.
  - Trình bày dạng thẻ (card), không dùng `<table>`, hiển thị tốt trên màn hình điện thoại.
  - Không thêm đăng nhập, không thêm quản lý phòng họp.

---

## 4. Phân chia task nhỏ theo TDD

### Task 1 — API đổi giờ cơ bản (`PATCH /api/bookings/:id`): thành công, validate đầu vào, 404
- **Phạm vi code (ở bước Xanh):** Thêm route `PATCH /api/bookings/:id` trong `server/index.js` kiểm tra id tồn tại (`404`), validate `date` (`YYYY-MM-DD` hợp lệ trên lịch), `startTime`/`endTime` (`HH:MM`, `endTime > startTime`, `400`), và cập nhật `date`, `start_time`, `end_time` rồi trả `200` kèm bản ghi đã cập nhật.
- **Test cần viết (`tests/reschedule-booking.test.js`):**
  1. Đổi ngày/giờ hợp lệ cập nhật đúng dòng cũ (`id`, `title`, `roomId`, `status` giữ nguyên), `GET /api/rooms?date=` bỏ khung cũ và thêm khung mới.
  2. `endTime <= startTime` trả `400`, dữ liệu cũ không đổi.
  3. Thiếu trường hoặc ngày/giờ sai định dạng (`2099-02-31`, `09-00`) trả `400`.
  4. Lịch không tồn tại (`999999`) trả `404`.
- **Bằng chứng:** `docs/evidence/red-1.txt` (test trượt vì chưa có route `PATCH /api/bookings/:id`) → `docs/evidence/green-1.txt` (`npm test` xanh, `git diff tests/` trống).
- **Cách kiểm trên trình duyệt:** Kiểm tra nhanh sau Task 3 (API có thể kiểm kèm `GET /api/bookings` và `GET /api/rooms?date=`).

### Task 2 — Quy tắc từ chối nghiệp vụ khi đổi giờ
- **Phạm vi code (ở bước Xanh):** Bổ sung vào route `PATCH /api/bookings/:id` trong `server/index.js`:
  - Từ chối lịch `status !== 'booked'` (`409`, `Không thể đổi giờ lịch đã hủy`).
  - Từ chối lịch có thời điểm bắt đầu đã qua (`409`, `Không thể đổi giờ lịch đã bắt đầu`).
  - Từ chối thời điểm đích đã qua (`400`, `Không thể đổi lịch sang thời điểm đã qua`).
  - Kiểm tra trùng khung giờ với lịch khác `status = 'booked'`, cùng `room_id`, cùng `date`, **loại trừ `id != bookingId`** (`409`, `Phòng đã có người đặt trong giờ này`).
- **Test cần viết (bổ sung vào `tests/reschedule-booking.test.js`):**
  1. Đổi giờ lịch đã hủy bị từ chối `409`, giữ nguyên `cancelled` và giờ cũ.
  2. Đổi giờ lịch đã bắt đầu (ngày `2020-01-01`) bị từ chối `409`, giữ nguyên giờ cũ.
  3. Đổi lịch tương lai sang thời điểm đã qua (`2020-01-02`) bị từ chối `400`, giữ nguyên giờ cũ.
  4. Đổi sang khung trùng lịch khác cùng phòng bị từ chối `409`, giữ nguyên giờ cũ.
  5. Đổi chồng với chính khung giờ cũ của nó (không trùng ai khác) vẫn trả `200`.
  6. Đổi vào khung giờ cũ của một lịch đã hủy vẫn trả `200`.
  7. Đổi giờ 1 buổi trong chuỗi lặp `series_id` chỉ đổi đúng buổi đó, các buổi khác giữ nguyên.
- **Bằng chứng:** `docs/evidence/red-2.txt` (các test quy tắc mới trượt vì chưa kiểm tra) → `docs/evidence/green-2.txt` (`npm test` xanh, `git diff tests/` trống).
- **Thử test có bắt được lỗi không (sau bước Xanh):** Tạm bỏ kiểm tra trùng lịch (hoặc quy tắc không đổi lịch đã hủy) trong `server/index.js`, chạy `npm test` xác nhận có test trượt, ghi nhận kết quả, rồi `git restore server/index.js`.

### Task 3 — Giao diện `Đổi giờ` trên màn `Lịch của tôi`
- **Phạm vi code:** Cập nhật `src/MyBookingsView.jsx` và `src/styles.css`:
  - Thêm nút `Đổi giờ` trên thẻ `Đã đặt` (cạnh nút `Hủy lịch`); không hiện trên thẻ `Đã hủy`.
  - Bấm `Đổi giờ` mở hộp thoại tiếng Việt gồm `DateField` (hiển thị `DD/MM/YYYY`), ô `Từ`, ô `Đến`, nút `Quay lại` và nút `Lưu thay đổi` (`btn-primary`, màu `#b3121b`).
  - Lỗi hợp lệ hóa hoặc lỗi từ API hiển thị rõ ràng trong hộp thoại (không đóng hộp thoại để người dùng sửa lại).
  - Thành công: đóng hộp thoại, cập nhật thẻ ngay, hiển thị thông báo `Đã đổi giờ lịch`.
- **Cách kiểm:**
  - `npm test` và `npm run build` đều qua.
  - Tự bấm kiểm tra trên trình duyệt từng tiêu chí AC-1 đến AC-6 (kể cả bấm `Đổi giờ` trên lịch đã bắt đầu, trùng lịch, giờ không hợp lệ, `Quay lại`), tải lại trang kiểm tra dữ liệu bền vững, kiểm màn `Phòng họp`, kiểm dữ liệu từ bản 0.1 còn nguyên, kiểm giao diện không tràn ngang trên màn hình điện thoại (`<= 600px`).

---

## 5. Phát hành 0.2

- Chạy `npm test` và `npm run build` đều qua.
- Ghi release note bản 0.2 vào `CHANGELOG.md`.
- Viết/cập nhật `docs/deploy.md`, `docs/delegation-log.md`, `docs/evidence/verification.md`.
- Kiểm không có khóa/mật khẩu/token trong repo.
- Đưa lên mạng theo `docs/deploy.md` (hoặc quay video chạy `npm start` và ghi rõ lý do nếu không deploy online).
- Gắn tag `v0.2` đúng commit đã phát hành.

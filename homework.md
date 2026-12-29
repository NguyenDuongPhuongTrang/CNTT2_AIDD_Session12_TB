# Bài tập về nhà Session 12: Thêm một tính năng theo plan và TDD, phát hành 0.2

Được dùng AI (Antigravity). Không cần tự gõ code. Thời gian khoảng 3 giờ.

## Tình huống

Bản 0.1 của bạn đã có người dùng. Họ cần làm được một việc "đổi ý": huỷ một thứ đã tạo, hoặc trả lại thứ đã mượn. Việc này đụng vào dữ liệu đang có và có trường hợp **phải từ chối**, nên làm theo plan và viết test trước.

## Đầu vào

Repo của bạn (đã có `AGENTS.md`, spec, bản 0.1). Trong gói: `prompts.txt`, `templates/`.

## Chọn tính năng theo đề của bạn

| Đề | Tính năng | Quy tắc từ chối gợi ý |
|---|---|---|
| Đặt phòng | Huỷ lịch đã đặt | Không huỷ lịch đã bắt đầu; không huỷ lịch đã huỷ |
| Chi tiêu | Huỷ một khoản chi (không xoá dòng; tổng không tính khoản huỷ) | Không huỷ khoản của tháng trước; không huỷ hai lần |
| Thư viện | Trả sách | Không trả phiếu đã trả; sách chỉ mượn được khi đã trả |

Nếu app đã có tính năng này, chọn việc cùng kiểu (đổi giờ lịch, sửa khoản chi, gia hạn mượn) và ghi rõ lý do.

## Việc cần làm

1. **Tiêu chí trước.** Viết ít nhất 4 tiêu chí nghiệm thu, trong đó ít nhất 2 là trường hợp bị từ chối, mỗi tiêu chí có ví dụ cụ thể (làm gì, thấy gì).
2. **Plan.** Nhờ agent lập `docs/plans/<ten-tinh-nang>.md` gồm 2 đến 4 task nhỏ, mỗi task ghi test nào và cách kiểm. Bạn đọc, sửa, rồi commit trước khi có code.
3. **Đỏ.** Với mỗi task: agent **chỉ viết test**, chạy `npm test`. Test mới phải trượt vì chưa có hành vi, không phải vì lỗi cú pháp hay sai đường dẫn. Lưu kết quả vào `docs/evidence/red-<số>.txt`, commit `test: ...`.
4. **Xanh.** Agent viết code, **không sửa tệp test**. Lưu `docs/evidence/green-<số>.txt`, tự xem `git diff` của thư mục test phải trống, commit `feat: ...`. Làm đủ ít nhất 2 vòng đỏ rồi xanh.
5. **Thử test có bắt được lỗi không.** Nhờ agent cố ý bỏ một quy tắc từ chối (chỉ trong code, không commit), chạy `npm test`, phải có test trượt. Khôi phục bằng `git restore`. Nếu vẫn xanh hết thì bổ sung test.
6. **Thử trên trình duyệt.** Test API không bấm nút trên giao diện. Tự bấm từng tiêu chí, kể cả các trường hợp bị từ chối. Kiểm dữ liệu tạo từ bản 0.1 vẫn còn và dùng được.
7. **Phát hành 0.2.** `npm test` và `npm run build` đều qua, ghi release note vào `CHANGELOG.md`, đưa lên mạng theo `docs/deploy.md`, đặt tag `v0.2` cho đúng commit đã đưa lên.

## Lưu ý

- Test nào xanh ngay khi chưa có code thì chưa chứng minh được gì: xem lại và ghi vào nhật ký.
- Tên tệp, hàm, biến viết bằng tiếng Anh có nghĩa.
- Không đưa khóa, mật khẩu, token vào repo, nhật ký, ảnh chụp hay khung chat.
- Nếu không có bản trên mạng: nộp video quay bản chạy bằng `npm start` và ghi lý do; phần sản phẩm tối đa 35/50.

## Nộp

- Link bản chạy thật và link repo có tag `v0.2`.
- Trong repo: plan, `docs/delegation-log.md`, `docs/evidence/` (kết quả đỏ, xanh, bảng kiểm).

## Chấm (100)

| Tiêu chí | Điểm |
|---|---|
| Sản phẩm: tiêu chí đúng trên bản 0.2 (30), `npm test` qua (10), phát hành có tag và release note (10) | 50 |
| Giao việc cho AI: plan chia task, lời giao, chỗ agent làm lệch và cách bạn xử lý | 25 |
| Bằng chứng và giải thích: đỏ trước xanh, thử bỏ quy tắc, bảng thử trên trình duyệt | 25 |

# Web mới theo Figma: code xong, chờ duyệt (10/12/2026)

Phạm vi: `docs/spec.md` · Cách chạy, deploy: `README.md` · Quy ước giao diện: `DESIGN.md`

**Mở phiên mới ngay trong thư mục này** (nhánh `claude/megao-ui-redesign-d04bde`), vì mọi thay đổi CHƯA commit.

## Trạng thái
Đủ mọi trang khách và mọi mục quản trị trong spec. Commit, push, deploy chỉ làm khi chủ dự án bảo. Push `main` là tự deploy lên web thật.

Đã kiểm tra ngày 10/12/2026:
- Build production, 28 test, typecheck.
- 17 trang khách × 9 cỡ (360 đến 1920): không tràn ngang, không ảnh hỏng, không lỗi console. Chạy cả khi `SAMPLE_DATA` tắt.
- So ảnh với `prototype/site` ở 1512 và 390. Chỗ khác là cố ý, xem dưới.
- Thao tác thật ở từng mục quản trị, form khách, quét QR bằng camera giả lập, đọc lại tem QR bằng máy.
- API quản trị chặn người chưa đăng nhập và yêu cầu từ web khác.

Chưa kiểm tra: camera và đèn pin trên điện thoại thật; captcha Turnstile với khoá thật; build Docker.

## Cố ý khác thiết kế
- Giới thiệu: chứng nhận, đối tác ẩn khi chưa có; con số, mốc, vùng trồng, phim, chứng nhận (PDF), đối tác sửa ở Quản trị > Cài đặt chung > Trang giới thiệu.
- Tin tức: bài mới nhất đứng đầu, thay vì bài "30 năm" ghim cố định.
- Kết quả truy xuất: chưa có file PDF thì ghi "đang được cập nhật"; bỏ bảng kiểm nghiệm minh hoạ toàn "Đạt". Cảnh báo không nói "ở nhiều tỉnh" vì web không biết khách quét ở đâu.
- Quét mã: camera thật, thêm chọn ảnh chụp tem.

## Chờ khách trả lời
- **Tên miền** nằm trong tem QR. `lamsonthaibinh.com` ngày 10/12 chưa mở được. Phải chốt trước khi in tem.
- **Phim giới thiệu**: link đang cài là video "quy trình sản xuất gạo" của kênh Phuong Nguyen, KHÔNG phải phim của Lam Sơn (Claude gắn tạm ngày 24/10). Đổi hoặc xoá ở Quản trị > Cài đặt chung > Trang giới thiệu.
- **Chính sách bảo mật**: ghi xoá sau 24 tháng nhưng web chưa tự xoá; căn cứ pháp lý cần luật sư rà lại.
- Hotline/email (web 0227 355 2666, catalog 02273.851.289) · tên nhóm "Gạo bếp ăn" · thêm Gạo nếp · vùng trồng, giấy tờ Gạo tẻ · ảnh bao bì thật trong `~/Downloads/Catalog_Lam_Son_Thai_Binh.docx`.
- Các vùng Quỳnh Phụ, Kiến Xương, Tiên Lữ, số "288 tỷ", "1/3 sản lượng tỉnh" đang lấy theo thiết kế.

## Công cụ
```
(cd prototype && python3 -m http.server 4321 --bind 127.0.0.1)   # bản thiết kế
DATA_DIR=/tmp/lstb-data npx next dev -p 3100                      # web mới
python3 .claude/so-sanh/cmp.py 1512 /lien-he /lien-he lh15        # so ảnh hai bên
```

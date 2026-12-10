# Spec: Website Lam Sơn Thái Bình (làm lại)

Ngày: 10/12/2026 · Người duyệt: Quyền Lương · Trạng thái: đã duyệt 10/12/2026

Thiết kế chuẩn: [Figma](https://www.figma.com/design/1EsuzGR4XZCdBPZyPmC28Q), 79 màn. Bản HTML cùng nội dung nằm ở `prototype/site`
(đã đối chiếu trang chủ ngày 10/12: khớp từng chữ). Chỗ hai bên khác nhau là danh mục gạo: lấy theo yêu cầu mới của khách.

## Ai dùng và làm việc gì
| Người dùng | Việc chính | Thiết bị |
|---|---|---|
| Khách mua gạo lẻ | Xem loại gạo, quét mã trên bao, tìm đại lý gần nhà | Điện thoại |
| Đại lý, bếp ăn, nhà phân phối | Xin báo giá, đăng ký làm đại lý | Điện thoại, máy tính |
| Nhân viên Lam Sơn | Sửa sản phẩm, đại lý, slide, khuyến mãi, tin; tạo mã lô; gọi lại khách | Máy tính (1512×860), điện thoại |

## Làm
- Trang công khai: trang chủ, sản phẩm + chi tiết, tìm kiếm, truy xuất (tra mã, quét camera thật, kết quả, cảnh báo, mã sai), đại lý,
  khuyến mãi, liên hệ, giới thiệu, tin tức + bài viết, chính sách bảo mật, 404.
- Quản trị: tổng quan, sản phẩm, slide, popup, khuyến mãi, đại lý, mã truy xuất (in tem QR thật), tin tức (có trình soạn bài), liên hệ, cài đặt + SEO, tài khoản.
- Danh mục gạo mới: ST25, Đài thơm (chuyển đổi hữu cơ) · Đài thơm, BC, Gạo tẻ · VN10, Khang Dân.
- Giữ bộ kiểm tra SEO cho bài viết đã làm tháng 11.

## Không làm (lần này)
- Bán hàng, giỏ hàng, thanh toán.
- Tự gửi tin Zalo/SMS. Số khách để lại nằm trong Quản trị, nhân viên gọi hoặc nhắn tay.
- Bản đồ Google có ghim thật cho từng đại lý: dùng bản đồ minh hoạ như thiết kế, kèm nút mở Google Maps.

## Dữ liệu
| Dữ liệu | Nguồn chuẩn | Ghi chú |
|---|---|---|
| Sản phẩm, slide, tin, khuyến mãi, đại lý, lô gạo | Quản trị web | File JSON trên volume `/app/data`, như web cũ |
| Yêu cầu báo giá, đăng ký đại lý, nhận ưu đãi | Form trên web | Nhân viên xem trong Quản trị |

**Dữ liệu mẫu:** đại lý, số điện thoại đại lý, lô gạo, khuyến mãi trong thiết kế là giả. Bản xem thử hiện đầy đủ để duyệt.
Khi chạy thật (`SAMPLE_DATA` khác `1`) các mục này bắt đầu trống, hiện màn trống có sẵn trong thiết kế, chờ Lam Sơn nhập.

## Dữ liệu cá nhân và quyền
| Dữ liệu | Vì sao cần | Ai xem được | Giữ bao lâu | Đồng ý |
|---|---|---|---|---|
| Tên, số điện thoại, nhu cầu | Gọi lại báo giá | Người có tài khoản quản trị | Tới khi xoá tay trong Quản trị | Có ô đồng ý ở form, theo thiết kế |

## Quyết định lớn
| Quyết định | Chọn | Được | Mất / rủi ro | Cách khác, vì sao không chọn |
|---|---|---|---|---|
| Phần lõi | Bỏ toàn bộ giao diện cũ, giữ đăng nhập, tải ảnh, chống spam, đóng gói và deploy (Next.js) | Phần bảo mật và deploy đã chạy thật, không phải thử lại | Vẫn cùng repo, phải dọn kỹ file cũ | Viết mới từ số 0: thêm công mà khách không thấy khác gì |
| Giao diện | Chuyển đúng markup và CSS của thiết kế sang React | Giống Figma nhất | CSS dài (khoảng 3.700 dòng), không dùng Tailwind cho phần này | Vẽ lại bằng Tailwind: dễ lệch, lâu hơn |
| Lưu trữ | File JSON, ghi tuần tự và ghi an toàn | Không thêm máy chủ cơ sở dữ liệu | Chỉ chạy được một bản web cùng lúc; hợp quy mô hiện tại | Postgres: nặng hơn nhu cầu |
| Next.js | Nâng lên bản đã vá lỗ hổng | Vá lỗ hổng bảo mật, build không bị chặn | Phải chạy lại toàn bộ kiểm thử, đằng nào cũng làm | Giữ 16.4.3: còn lỗ hổng |

## Câu hỏi còn mở (không chặn việc code)
- Hotline và email: theo Figma (0227 355 2666) hay theo catalog (02273.851.289)? Sửa được trong Quản trị.
- Có thêm nhóm Gạo nếp không?
- Vùng trồng và giấy tờ của Gạo tẻ.
- Ảnh bao bì thật: catalog có sẵn ảnh 7 loại, có dùng thay ảnh hạt gạo không?

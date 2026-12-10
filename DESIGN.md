# Quy ước giao diện

Nguồn chuẩn: Figma `1EsuzGR4XZCdBPZyPmC28Q`, bản HTML tương đương ở `prototype/site`.

- **Màu** (biến ở `src/styles/site.css`): xanh `--green` (#00893B) cho chữ, link; `--green-fill` (#0A9A43) cho nút và mảng nền, sáng hơn một bậc để nhìn cùng tông với chữ logo; vàng `--yellow` cho hành động truy xuất, ưu đãi; ba dòng gạo có màu riêng `--cao-cap`, `--bep-an`, `--lam-hang`. Nền trắng, `--paper`, `--soft`. Không dùng nền xanh đen.
- **Chữ**: tiêu đề Quicksand (`--head`), thân bài Be Vietnam Pro (`--body`).
- **Ảnh**: ảnh thật của Lam Sơn. Ảnh minh hoạ phải ghi rõ là minh hoạ.
- **CSS**: file trong `src/styles` chép nguyên từ thiết kế, giữ đúng thứ tự import ở `src/app/layout.tsx`. Phần thêm để ở `app.css` (trang khách) và `admin-app.css` (quản trị). Tiền tố: `hb-` trang chủ, `sp-` sản phẩm, `tx-` truy xuất, `co-` đại lý, liên hệ, khuyến mãi, `ct-` nội dung, `pl-` chính sách, `ad-` quản trị.
- **Cỡ màn**: mốc chính 1000px; `m-only`, `d-only` để ẩn hiện theo cỡ.
- **Không** ẩn nội dung chờ cuộn hoặc chờ rê chuột. Tôn trọng `prefers-reduced-motion`.
- Mọi danh sách phải có màn trống; mọi form báo lỗi ngay dưới ô.
- **Chuyển động** (`src/components/shell/motion.tsx`): khối trồi lên khi cuộn tới, ảnh thu vào khung, số và vạch chạy, ảnh lớn trôi nhẹ. Thêm khối mới thì thêm class vào danh sách trong file đó. Nội dung phải luôn hiện sẵn khi chưa có JavaScript; tôn trọng chế độ giảm chuyển động của máy.

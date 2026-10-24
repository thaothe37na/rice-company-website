# Rice Company Website

Website doanh nghiệp (Next.js 16 App Router) + trang quản trị nội dung (CMS).

## Stack
- Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/Radix
- Content: file JSON trong `data/` (seed từ `src/content/`), không cần DB
- Ảnh upload: `public/uploads/` (tự nén WebP qua `sharp`)

## Yêu cầu môi trường
Xem đầy đủ trong `.env.example`. Tóm tắt:
```
ADMIN_USERNAME / ADMIN_PASSWORD / ADMIN_EMAIL   # chỉ dùng lần đầu để tạo data/admin.json
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / MAIL_FROM   # gửi email quên mật khẩu
NEXT_PUBLIC_TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY       # captcha Cloudflare (trống = tắt)
NEXT_PUBLIC_SITE_URL=...  # URL công khai (canonical/OG/sitemap/link email)
NEXT_PUBLIC_GA_ID=        # để trống = tắt GA4
```

## Bảo mật trang quản trị
- Tài khoản lưu ở `data/admin.json` (mật khẩu băm scrypt). Không có mật khẩu mặc định.
- Đổi mật khẩu / email khôi phục: Quản trị → Tài khoản & bảo mật. Đổi mật khẩu sẽ đăng xuất mọi thiết bị khác.
- Quên mật khẩu: `/quen-mat-khau` gửi link (hiệu lực 30 phút) tới email khôi phục. Cần cấu hình SMTP.
- Mất cả mật khẩu lẫn email: xoá `data/admin.json` trên volume, đặt lại `ADMIN_PASSWORD`, khởi động lại.
- Giới hạn: sai 5 lần/IP (hoặc 10 lần/tài khoản) trong 15 phút thì bị chặn tới hết khung 15 phút đó; quên mật khẩu 3 lần/giờ; form liên hệ 5 lần/10 phút. Bộ đếm nằm trong RAM, khởi động lại là về 0.
- Captcha Cloudflare Turnstile ở đăng nhập, quên mật khẩu và form liên hệ (khi có key).

## Chạy local
```
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

## Trang
- Public: `/`, `/gioi-thieu`, `/san-pham`, `/dich-vu`, `/tin-tuc`, `/lien-he`, `/truy-xuat/[ma]`
- Admin: `/login` → `/admin` (Sản phẩm · Tin tức · Yêu cầu tư vấn · Nội dung trang · Cài đặt)

## Triển khai
- Build container từ `Dockerfile` (Next standalone).
- Nền tảng: Coolify, deploy tự động từ nhánh `main` (GitHub webhook).
- Volume bền: `/app/data` và `/app/public/uploads`.

## Ghi chú
- `data/` và `public/uploads/` KHÔNG commit (chứa dữ liệu khách). Chúng nằm trên volume của server.
- Ảnh/tài liệu thật của khách sẽ thay cho ảnh mẫu hiện tại.

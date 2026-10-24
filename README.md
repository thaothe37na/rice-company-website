# Rice Company Website

Website doanh nghiệp (Next.js 16 App Router) + trang quản trị nội dung (CMS).

## Stack
- Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/Radix
- Content: file JSON trong `data/` (seed từ `src/content/`), không cần DB
- Ảnh upload: `public/uploads/` (tự nén WebP qua `sharp`)

## Yêu cầu môi trường
Xem đầy đủ trong `.env.example`. Tóm tắt:
```
ADMIN_USERNAME / ADMIN_PASSWORD   # chỉ dùng lần đầu để tạo data/admin.json
NEXT_PUBLIC_TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY       # captcha Cloudflare (trống = tắt)
NEXT_PUBLIC_SITE_URL=...  # URL công khai (canonical/OG/sitemap)
NEXT_PUBLIC_GA_ID=        # để trống = tắt GA4
```

## Bảo mật trang quản trị
- Tài khoản lưu ở `data/admin.json` (mật khẩu băm scrypt). Không có mật khẩu mặc định.
- Đổi mật khẩu: Quản trị → Tài khoản & bảo mật. Đổi mật khẩu sẽ đăng xuất mọi thiết bị khác.
- Quên mật khẩu: xoá `data/admin.json` trên volume, đặt lại `ADMIN_PASSWORD`, khởi động lại.
- Giới hạn: sai 5 lần/IP (hoặc 10 lần/tài khoản) trong 15 phút thì bị chặn tới hết khung 15 phút đó; form liên hệ 5 lần/10 phút. Bộ đếm nằm trong RAM, khởi động lại là về 0.
- Captcha Cloudflare Turnstile ở đăng nhập và form liên hệ (khi có key).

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
- Push `main` → GitHub Actions (`.github/workflows/deploy.yml`) build image từ `Dockerfile`
  (Next standalone), đẩy lên `ghcr.io/thaothe37na/rice-company-website`, rồi gọi Coolify deploy.
- Coolify (VPS 13.140.64.56, app `rice-web`) chỉ kéo image về chạy, không build trên VPS.
- Biến build `NEXT_PUBLIC_*` đặt ở GitHub → Settings → Secrets and variables → Actions → Variables
  (đổi xong phải chạy lại workflow). Biến chạy (ADMIN_*, TURNSTILE_SECRET_KEY…) đặt trong Coolify.
- Cần secret `COOLIFY_TOKEN` (Coolify → Keys & Tokens → API token, quyền deploy) để tự deploy;
  thiếu thì image vẫn được build, vào Coolify bấm Deploy tay.
- Volume bền: `/app/data` và `/app/public/uploads`.

## Ghi chú
- `data/` và `public/uploads/` KHÔNG commit (chứa dữ liệu khách). Chúng nằm trên volume của server.
- Ảnh/tài liệu thật của khách sẽ thay cho ảnh mẫu hiện tại.

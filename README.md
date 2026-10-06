# Rice Company Website

Website doanh nghiệp (Next.js 16 App Router) + trang quản trị nội dung (CMS).

## Stack
- Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/Radix
- Content: file JSON trong `data/` (seed từ `src/content/`), không cần DB
- Ảnh upload: `public/uploads/` (tự nén WebP qua `sharp`)

## Yêu cầu môi trường
```
ADMIN_USERNAME=...        # tài khoản admin
ADMIN_PASSWORD=...
ADMIN_SECRET=...          # chuỗi bí mật ký cookie session
NEXT_PUBLIC_SITE_URL=...  # URL công khai (canonical/OG/sitemap)
NEXT_PUBLIC_GA_ID=        # để trống = tắt GA4
```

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

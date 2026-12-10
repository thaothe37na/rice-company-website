# Website Lam Sơn Thái Bình

Web giới thiệu gạo, truy xuất nguồn gốc theo lô và trang quản trị nội dung.
Phạm vi: `docs/spec.md` · Quy ước giao diện: `DESIGN.md` · Việc còn lại: `docs/TIEP-TUC.md`

## Công nghệ
- Next.js 16 (App Router), React 19, CSS thường trong `src/styles`. Không dùng Tailwind, không cần cơ sở dữ liệu.
- Nội dung: file JSON trong `data/site`, ghi tuần tự. **Chỉ chạy một bản web cùng lúc.**
- Ảnh, PDF tải lên: `public/uploads` (ảnh tự đổi sang WebP).

## Chạy trên máy
```
npm install
npm run dev                  # http://localhost:3000, có sẵn dữ liệu mẫu
npm run typecheck && npm test && npm run build
```
Biến môi trường: xem `.env.example`.

## Trang
- Khách: `/`, `/san-pham`, `/tim-kiem`, `/truy-xuat` (`/quet`, `/[mã]`), `/dai-ly`, `/khuyen-mai`, `/gioi-thieu`, `/tin-tuc`, `/lien-he`, `/chinh-sach-bao-mat`
- Quản trị: `/quan-tri`

## Dữ liệu mẫu
Đại lý, lô gạo, khuyến mãi, tin và khách trong thiết kế là giả, chỉ hiện khi chạy dev hoặc `SAMPLE_DATA=1`.
Image đang bật sẵn `SAMPLE_DATA=1` (dòng `ENV` trong `Dockerfile`) để làm bản demo cho khách, và chặn Google.
Khi chạy thật: xoá dòng đó, xoá `/app/data/site` trên volume rồi deploy lại, vì mỗi lần bấm lưu trong Quản trị thì dữ liệu mẫu cũng được ghi vào đó. Khách để lại số trong lúc demo cũng nằm ở `/app/data/site/leads.json`, cần thì chép ra trước.

## Quản trị
- Tài khoản ở `data/admin.json` (mật khẩu băm scrypt). Quên mật khẩu: xoá file này trên volume, đặt lại `ADMIN_PASSWORD`, khởi động lại.
- Sai 5 lần mỗi IP hoặc 10 lần mỗi tài khoản trong 15 phút thì bị chặn. Form khách: 5 lần mỗi 10 phút. Bộ đếm nằm trong RAM.

## Triển khai
- Push `main` là tự deploy: GitHub Actions build image lên GHCR rồi gọi Coolify (app `rice-web`).
- Biến build `NEXT_PUBLIC_*` đặt ở GitHub (Settings > Secrets and variables > Actions); biến chạy (`ADMIN_*`, `TURNSTILE_SECRET_KEY`…) đặt ở Coolify.
- Volume bền: `/app/data` và `/app/public/uploads`.
- Lần đầu chạy bản này, web tự chép khách và mã theo dõi từ dữ liệu web cũ (`src/lib/import-old.ts`), file cũ giữ nguyên.

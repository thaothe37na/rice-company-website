import { site } from "@/content/site";

/** Các trang cố định có ô SEO riêng trong admin, kèm tiêu đề / mô tả mặc định. */
export const SEO_PAGES = [
  {
    key: "home",
    name: "Trang chủ",
    path: "/",
    title: "Gạo Lam Sơn Thái Bình — Gạo sạch từ đại điền, truy xuất tới từng bao",
    description:
      "Công ty cổ phần Lam Sơn Thái Bình (LATEXCO) — 30 năm xay xát, đánh bóng gạo và sản xuất bột thô. Gạo cao cấp chuyển đổi hữu cơ, gạo bếp ăn, gạo làm hàng. Truy xuất nguồn gốc bằng mã QR.",
  },
  {
    key: "gioi-thieu",
    name: "Giới thiệu",
    path: "/gioi-thieu",
    title: "Giới thiệu — Lam Sơn Thái Bình (LATEXCO)",
    description:
      "30 năm xay xát, đánh bóng gạo và sản xuất bột thô: câu chuyện từ 1996, sứ mệnh — tầm nhìn, cơ cấu tập đoàn 4 công ty thành viên và năng lực nhà máy Lam Sơn Thái Bình.",
  },
  {
    key: "san-pham",
    name: "Sản phẩm",
    path: "/san-pham",
    title: "Sản phẩm — Gạo cao cấp, gạo bếp ăn, gạo làm hàng | Lam Sơn Thái Bình",
    description:
      "Ba dòng gạo Lam Sơn Thái Bình: gạo ăn cao cấp chuyển đổi hữu cơ (ST25, Ngọc Nương 9, Đài thơm 8), gạo cho bếp ăn tập thể và gạo làm hàng cho nhà phân phối. Đóng bao từ 5kg đến 50kg, có mã QR truy xuất.",
  },
  {
    key: "dich-vu",
    name: "Dịch vụ",
    path: "/dich-vu",
    title: "Dịch vụ — Xay xát, đánh bóng, bột thô & cung ứng gạo sỉ | Lam Sơn Thái Bình",
    description:
      "Xay xát & gia công theo hợp đồng, đánh bóng gạo, sản xuất bột thô, cung ứng gạo sỉ và chương trình khuyến mãi cho đại lý. Báo giá trong ngày cùng LATEXCO.",
  },
  {
    key: "tin-tuc",
    name: "Tin tức",
    path: "/tin-tuc",
    title: "Tin tức — Giá lúa gạo, dịch bệnh, xuất khẩu | Lam Sơn Thái Bình",
    description:
      "Cập nhật giá lúa gạo theo tuần, phòng trừ dịch bệnh trên lúa, thị trường xuất khẩu gạo và hoạt động của Lam Sơn Thái Bình (LATEXCO).",
  },
  {
    key: "lien-he",
    name: "Liên hệ",
    path: "/lien-he",
    title: `Liên hệ — Báo giá gạo sỉ | ${site.brand}`,
    description: `Liên hệ ${site.brand} (${site.latin}): hotline ${site.hotline}, điện thoại ${site.phone}, email ${site.email}. Địa chỉ: ${site.address}.`,
  },
] as const;

export type SeoPageKey = (typeof SEO_PAGES)[number]["key"];

export const seoPage = (key: SeoPageKey) => SEO_PAGES.find((p) => p.key === key)!;

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://lamsonthaibinh.com.vn",
  brand: "Lam Sơn Thái Bình",
  latin: "LATEXCO",
  legalName: "Công ty Cổ phần Lam Sơn Thái Bình",
  legalNameFull:
    "Công ty Cổ phần Sản xuất Kinh doanh Xuất nhập khẩu Lam Sơn Thái Bình",
  since: 1996,
  taxId: "1000139388",
  address: "Cụm công nghiệp Xuân Động, Xã Nam Đông Hưng, Tỉnh Hưng Yên",
  phone: "0227 355 2666",
  phoneHref: "tel:02273552666",
  email: "congtycplamsontb@gmail.com",
  facebook: "https://www.facebook.com/",
  zalo: "https://zalo.me/02273552666",
  hotline: "0227 355 2666",
  hotlineHref: "tel:02273552666",
} as const;

export const nav = [
  { label: "Trang chủ", href: "/" },
  { label: "Giới thiệu", href: "/gioi-thieu" },
  { label: "Sản phẩm", href: "/san-pham" },
  { label: "Dịch vụ", href: "/dich-vu" },
  { label: "Tin tức", href: "/tin-tuc" },
  { label: "Liên hệ", href: "/lien-he" },
] as const;

export const stats = [
  { n: "1996", l: "Năm thành lập" },
  { n: "30", l: "Năm kinh nghiệm" },
  { n: "288 tỷ", l: "Vốn điều lệ" },
  { n: "1/3", l: "Sản lượng tỉnh" },
] as const;

/** Chứng nhận & tài liệu năng lực — trạng thái thật: chờ KH gửi file. */
export const certifications = [
  { name: "Chứng nhận ATTP", note: "An toàn thực phẩm" },
  { name: "Bản tự công bố", note: "Sản phẩm gạo" },
  { name: "Phiếu kiểm nghiệm", note: "Chỉ tiêu chất lượng" },
  { name: "Danh sách vùng trồng", note: "Chỉ dẫn địa lý" },
] as const;

/** Đối tác / khách tiêu biểu — cần KH cung cấp tên thật. */
export const partners = [
  "Nhà phân phối miền Bắc",
  "Bếp ăn công nghiệp",
  "Hệ thống siêu thị",
  "Đại lý khu vực",
  "Trường học",
  "Đối tác xuất khẩu",
] as const;

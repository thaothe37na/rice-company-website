import type { Seo } from "@/lib/seo";
import type { SeoPageKey } from "@/content/seo-pages";

export interface Stat {
  value: string;
  label: string;
}
export interface Cert {
  name: string;
  note: string;
}
export interface ServiceItem {
  tag: string;
  title: string;
  desc: string;
}

export interface SiteContent {
  home: {
    heroTitle: string;
    heroTitleAccent: string;
    heroLede: string;
    ctaPrimary: string;
    ctaSecondary: string;
    /** Link YouTube video giới thiệu (trống = chỉ hiện ảnh bìa). */
    videoUrl: string;
  };
  stats: Stat[];
  certifications: Cert[];
  partners: string[];
  about: {
    title: string;
    lead: string;
    points: string[];
  };
  services: {
    heading: string;
    lead: string;
    items: ServiceItem[];
  };
  /** Ô SEO riêng của các trang cố định (trống = dùng mặc định trong seo-pages). */
  seo: Partial<Record<SeoPageKey, Seo>>;
}

export const pagesSeed: SiteContent = {
  home: {
    heroTitle: "Gạo ngon đến từ vùng đất —",
    heroTitleAccent: "minh bạch đến từng bao.",
    heroLede:
      "30 năm xay xát và đồng hành cùng nhà nông. Gạo cao cấp chuyển đổi hữu cơ, gạo bếp ăn và gạo làm hàng — truy xuất nguồn gốc tới tận lô bằng mã QR.",
    ctaPrimary: "Nhận báo giá gạo sỉ",
    ctaSecondary: "Đăng ký làm đại lý",
    // video tạm — thay bằng link YouTube video giới thiệu thật của công ty trong admin
    videoUrl: "https://www.youtube.com/watch?v=24lFmKo2G7s",
  },
  stats: [
    { value: "1996", label: "Năm thành lập" },
    { value: "30", label: "Năm kinh nghiệm" },
    { value: "288 tỷ", label: "Vốn điều lệ" },
    { value: "1/3", label: "Sản lượng tỉnh" },
  ],
  certifications: [
    { name: "Chứng nhận ATTP", note: "An toàn thực phẩm" },
    { name: "Bản tự công bố", note: "Sản phẩm gạo" },
    { name: "Phiếu kiểm nghiệm", note: "Chỉ tiêu chất lượng" },
    { name: "Danh sách vùng trồng", note: "Chỉ dẫn địa lý" },
  ],
  partners: [
    "Nhà phân phối miền Bắc",
    "Bếp ăn công nghiệp",
    "Hệ thống siêu thị",
    "Đại lý khu vực",
    "Trường học",
    "Đối tác xuất khẩu",
  ],
  about: {
    title: "30 năm, một chữ TÍN",
    lead: "Thành lập năm 1996, Lam Sơn Thái Bình (LATEXCO) phát triển thành công ty nông nghiệp đa ngành: xay xát, chế biến gạo, sản xuất bột thô và cung ứng vật tư nông nghiệp.",
    points: [
      "1996 — khởi đầu với xay xát & vật tư nông nghiệp",
      "Nhà máy riêng, quy trình khép kín",
      "4 công ty thành viên trong tập đoàn",
      "Vùng nguyên liệu đại điền liên kết",
    ],
  },
  services: {
    heading: "Nhận việc theo cách của đối tác",
    lead: "Mỗi dịch vụ có báo giá riêng theo sản lượng và quy cách — gọi hotline hoặc để lại nhu cầu để nhận bảng giá.",
    items: [
      {
        tag: "Theo hợp đồng",
        title: "Xay xát & gia công",
        desc: "Nhận lúa tươi hoặc lúa khô gia công theo hợp đồng: xay xát, lau bóng, đóng bao đúng quy cách. Kiểm soát tạp chất và tỷ lệ gãy từng lô, trả hàng đúng hẹn.",
      },
      {
        tag: "Theo yêu cầu",
        title: "Đánh bóng gạo",
        desc: "Đánh bóng khô theo yêu cầu — hạt gạo trắng đều, sạch cám, giữ mùi thơm tự nhiên. Phù hợp gạo bán lẻ, gạo làm hàng và hàng xuất khẩu.",
      },
      {
        tag: "Dây chuyền riêng",
        title: "Sản xuất bột thô",
        desc: "Dây chuyền riêng cho bột thô từ hạt lúa, kiểm soát độ ẩm và độ mịn theo từng đơn. Nguồn nguyên liệu ổn định quanh năm.",
      },
      {
        tag: "Số lượng lớn",
        title: "Cung ứng gạo sỉ",
        desc: "Nguồn gạo ổn định cho nhà phân phối, hệ thống siêu thị, bếp ăn công nghiệp và trường học. Đóng bao theo quy cách, có mã truy xuất từng bao, giao tận kho.",
      },
      {
        tag: "Cho đại lý",
        title: "Chương trình khuyến mãi",
        desc: "Chính sách giá theo sản lượng và ưu đãi theo mùa cho đại lý, nhà phân phối. Đăng ký hợp tác để nhận bảng giá riêng.",
      },
    ],
  },
  seo: {},
};

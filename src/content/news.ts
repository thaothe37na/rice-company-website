import type { Seo } from "@/lib/seo";

export type Post = {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  /** Thân bài dạng Markdown (admin soạn). Trống thì web dùng nội dung minh hoạ. */
  body?: string;
  image?: string;
  seo?: Seo;
};

export const categories = ["Giá lúa gạo", "Dịch bệnh", "Xuất khẩu", "Hoạt động công ty"];

export const posts: Post[] = [
  {
    slug: "gia-lua-gao-tuan-nay",
    title: "Giá lúa gạo tuần này: diễn biến và dự báo",
    category: "Giá lúa gạo",
    date: "2026-09-28",
    excerpt:
      "Cập nhật giá lúa tại các vùng nguyên liệu và khuyến nghị cho đại lý, nhà phân phối.",
    image: "/images/tin-gia-lua.webp",
  },
  {
    slug: "phong-tru-benh-dao-on-lua",
    title: "Phòng trừ bệnh đạo ôn trên lúa",
    category: "Dịch bệnh",
    date: "2026-09-20",
    excerpt:
      "Nhận biết sớm, biện pháp canh tác và xử lý khi phát hiện bệnh đạo ôn ở giai đoạn đẻ nhánh.",
    image: "/images/tin-dao-on.webp",
  },
  {
    slug: "xuat-khau-gao-viet-nam",
    title: "Xuất khẩu gạo Việt Nam: cơ hội từ thị trường cao cấp",
    category: "Xuất khẩu",
    date: "2026-09-12",
    excerpt:
      "Các thị trường khó tính đang tăng nhập gạo thơm, gạo đặc sản — doanh nghiệp cần gì để đáp ứng.",
    image: "/images/tin-xuat-khau.webp",
  },
  {
    slug: "lam-son-thai-binh-30-nam",
    title: "Lam Sơn Thái Bình: 30 năm một chữ TÍN",
    category: "Hoạt động công ty",
    date: "2026-09-02",
    excerpt:
      "Hành trình từ xưởng xay xát nhỏ năm 1996 tới chuỗi sản xuất gạo khép kín và vùng nguyên liệu đại điền.",
    image: "/images/tin-30-nam.webp",
  },
];

export function postBySlug(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

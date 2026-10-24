export type ProductGroup = {
  slug: string;
  name: string;
  tagline: string;
  desc: string;
  /** Nền dự phòng khi ảnh chưa tải xong. */
  tone: string;
  image: string;
};

import type { Seo } from "@/lib/seo";

export type Product = {
  slug: string;
  name: string;
  group: string;
  tagline: string;
  desc: string;
  specs: string[];
  origin: string;
  certifications: string[];
  trace: string;
  /** Ảnh sản phẩm (admin upload, hoặc ảnh mặc định trong /images). */
  image?: string;
  seo?: Seo;
};

export const groups: ProductGroup[] = [
  {
    slug: "cao-cap",
    name: "Gạo ăn cao cấp",
    tagline: "Cao cấp · Chuyển đổi hữu cơ",
    desc: "Ngọc Nương 9 · ST25 · Đài thơm 8 — hạt dài, thơm dịu, cơm dẻo ngọt.",
    tone: "from-[#E9DFC6] to-[#F7EFDC]",
    image: "/images/nhom-cao-cap.webp",
  },
  {
    slug: "bep-an",
    name: "Gạo bếp ăn",
    tagline: "Cho bếp ăn tập thể",
    desc: "Đài thơm · BC — ổn định nguồn, giá hợp lý cho bếp công nghiệp, trường học.",
    tone: "from-[#DCE4C2] to-[#EEF2E2]",
    image: "/images/nhom-bep-an.webp",
  },
  {
    slug: "lam-hang",
    name: "Gạo làm hàng",
    tagline: "Làm hàng · Nhà phân phối",
    desc: "VN10 · Khang Dân — số lượng lớn, đóng bao theo yêu cầu, giao tận kho.",
    tone: "from-[#E7DCC4] to-[#F3EAD7]",
    image: "/images/nhom-lam-hang.webp",
  },
];

export const products: Product[] = [
  {
    slug: "gao-st25",
    name: "Gạo ST25",
    group: "cao-cap",
    tagline: "Cao cấp · Chuyển đổi hữu cơ",
    desc: "Hạt dài, trắng trong, thơm dịu, cơm dẻo ngọt. Dòng gạo cao cấp chuyển đổi hữu cơ.",
    specs: ["Túi 5kg", "Bao 10kg", "Bao 25kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố", "Phiếu kiểm nghiệm"],
    trace: "LS-2026-0142",
    image: "/images/sp-st25.webp",
  },
  {
    slug: "gao-ngoc-nuong-9",
    name: "Gạo Ngọc Nương 9",
    group: "cao-cap",
    tagline: "Cao cấp · Chuyển đổi hữu cơ",
    desc: "Giống lúa chất lượng cao, cơm mềm dẻo, hương thơm tự nhiên.",
    specs: ["Túi 5kg", "Bao 10kg", "Bao 25kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0143",
    image: "/images/sp-ngoc-nuong-9.webp",
  },
  {
    slug: "gao-dai-thom-8",
    name: "Gạo Đài thơm 8",
    group: "cao-cap",
    tagline: "Cao cấp · Chuyển đổi hữu cơ",
    desc: "Hạt thon dài, cơm trắng mềm, phù hợp bữa ăn gia đình.",
    specs: ["Túi 5kg", "Bao 10kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0144",
    image: "/images/sp-dai-thom-8.webp",
  },
  {
    slug: "gao-dai-thom",
    name: "Gạo Đài thơm",
    group: "bep-an",
    tagline: "Cho bếp ăn tập thể",
    desc: "Nở vừa, cơm thơm, ổn định chất lượng theo lô cho bếp ăn tập thể.",
    specs: ["Bao 25kg", "Bao 50kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0151",
    image: "/images/sp-dai-thom.webp",
  },
  {
    slug: "gao-bc",
    name: "Gạo BC",
    group: "bep-an",
    tagline: "Cho bếp ăn tập thể",
    desc: "Giá hợp lý, số lượng lớn, phù hợp bếp công nghiệp, trường học.",
    specs: ["Bao 25kg", "Bao 50kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0152",
    image: "/images/sp-bc.webp",
  },
  {
    slug: "gao-vn10",
    name: "Gạo VN10",
    group: "lam-hang",
    tagline: "Làm hàng · Nhà phân phối",
    desc: "Cơm dẻo vừa, phù hợp làm hàng, đóng bao theo yêu cầu.",
    specs: ["Bao 25kg", "Bao 50kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0161",
    image: "/images/sp-vn10.webp",
  },
  {
    slug: "gao-khang-dan",
    name: "Gạo Khang Dân",
    group: "lam-hang",
    tagline: "Làm hàng · Nhà phân phối",
    desc: "Sản lượng lớn, giao tận kho, ổn định nguồn cho nhà phân phối.",
    specs: ["Bao 25kg", "Bao 50kg"],
    origin: "Đại điền Đông Hưng",
    certifications: ["ATTP", "Tự công bố"],
    trace: "LS-2026-0162",
    image: "/images/sp-khang-dan.webp",
  },
];

export function groupBySlug(slug: string): ProductGroup | undefined {
  return groups.find((g) => g.slug === slug);
}

export function productsByGroup(slug: string): Product[] {
  return products.filter((p) => p.group === slug);
}

export function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

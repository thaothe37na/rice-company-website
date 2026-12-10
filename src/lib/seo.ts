import type { Metadata } from "next";
import { BRAND } from "@/lib/site";

/** Tiêu đề / mô tả SEO admin nhập. Trống thì web tự sinh từ nội dung.
 *  keyword: từ khoá chính, chỉ dùng cho bộ chấm điểm SEO trong trang quản trị. */
export type Seo = { title?: string; description?: string; keyword?: string };

export const SEO_TITLE_MAX = 60;
export const SEO_DESC_MAX = 160;

/** Đọc ô SEO từ body admin gửi lên; bỏ trống thì không lưu. */
export function parseSeo(v: unknown): Seo | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const title = typeof o.title === "string" ? o.title.trim().slice(0, 120) : "";
  const description = typeof o.description === "string" ? o.description.trim().slice(0, 320) : "";
  const keyword = typeof o.keyword === "string" ? o.keyword.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  if (!title && !description && !keyword) return undefined;
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(keyword ? { keyword } : {}),
  };
}

/** Metadata cho 1 trang: ưu tiên ô SEO, không có thì dùng mặc định; kèm thẻ chia sẻ Zalo/Facebook. */
export function pageMetadata({
  seo,
  title,
  description,
  path,
  image,
}: {
  seo?: Seo;
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const t = seo?.title || title;
  const d = seo?.description || description;
  // trang không có ảnh riêng -> ảnh chia sẻ chung (app/opengraph-image.png)
  const images = [{ url: image ?? "/opengraph-image.png" }];
  return {
    title: { absolute: t },
    description: d,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: BRAND,
      url: path,
      title: t,
      description: d,
      images,
    },
    twitter: { card: "summary_large_image", title: t, description: d, images },
  };
}

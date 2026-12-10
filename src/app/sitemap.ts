import type { MetadataRoute } from "next";
import { SEO_KEYS } from "@/lib/catalog";
import { publicNews, publicProducts } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

// sản phẩm và tin nằm trên volume, đọc lúc Google hỏi chứ không dựng sẵn lúc build
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, news] = await Promise.all([publicProducts(), publicNews()]);
  return [
    ...SEO_KEYS.map(({ path }) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, priority: path === "/" ? 1 : 0.8 })),
    { url: `${SITE_URL}/chinh-sach-bao-mat`, priority: 0.2 },
    ...products.map((p) => ({ url: `${SITE_URL}/san-pham/${p.slug}`, priority: 0.7 })),
    ...news.map((n) => ({ url: `${SITE_URL}/tin-tuc/${n.slug}`, lastModified: n.date, priority: 0.5 })),
  ];
}

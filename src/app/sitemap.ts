import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { groups } from "@/content/products";
import { readProducts } from "@/lib/products";
import { readNews } from "@/lib/news";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url;
  const now = new Date();
  const [products, posts] = await Promise.all([readProducts(), readNews()]);

  const staticPages: MetadataRoute.Sitemap = [
    "",
    "/gioi-thieu",
    "/san-pham",
    "/dich-vu",
    "/tin-tuc",
    "/lien-he",
  ].map((p, i) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: i === 0 ? 1 : 0.8,
  }));

  const groupPages: MetadataRoute.Sitemap = groups.map((g) => ({
    url: `${base}/san-pham/${g.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${base}/san-pham/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const newsPages: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${base}/tin-tuc/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticPages, ...groupPages, ...productPages, ...newsPages];
}

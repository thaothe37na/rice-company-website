import type { Metadata } from "next";
import { SEO_KEYS } from "@/lib/catalog";
import { readSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import type { SeoKey } from "@/lib/types";

/** Tiêu đề, mô tả, ảnh chia sẻ của trang cố định, sửa trong Quản trị > Cài đặt > SEO. */
export async function pageSeo(key: SeoKey): Promise<Metadata> {
  const s = (await readSettings()).seo[key];
  return pageMetadata({ title: s.title, description: s.desc, path: SEO_KEYS.find((k) => k.key === key)!.path, image: s.img || "/img/hero-dong-vang.jpg" });
}

import { promises as fs } from "fs";
import path from "path";
import type { Metadata } from "next";
import { pagesSeed, type SiteContent } from "@/content/pages";
import { seoPage, type SeoPageKey } from "@/content/seo-pages";
import { pageMetadata } from "@/lib/seo";

export type { SiteContent };

const DATA_PATH = path.join(process.cwd(), "data", "content.json");

function merge(seed: SiteContent, parsed: Partial<SiteContent>): SiteContent {
  return {
    home: { ...seed.home, ...(parsed.home ?? {}) },
    stats: Array.isArray(parsed.stats) ? parsed.stats : seed.stats,
    certifications: Array.isArray(parsed.certifications) ? parsed.certifications : seed.certifications,
    partners: Array.isArray(parsed.partners) ? parsed.partners : seed.partners,
    about: { ...seed.about, ...(parsed.about ?? {}) },
    services: {
      heading: parsed.services?.heading ?? seed.services.heading,
      lead: parsed.services?.lead ?? seed.services.lead,
      items: Array.isArray(parsed.services?.items) ? parsed.services.items : seed.services.items,
    },
    seo: parsed.seo && typeof parsed.seo === "object" ? parsed.seo : seed.seo,
  };
}

export async function readContent(): Promise<SiteContent> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    return merge(pagesSeed, JSON.parse(raw) as Partial<SiteContent>);
  } catch {
    return pagesSeed;
  }
}

export async function writeContent(content: SiteContent): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(content, null, 2)}\n`, "utf-8");
}

/** Metadata cho trang cố định: ô SEO admin nhập, trống thì dùng mặc định. */
export async function pageSeoMetadata(key: SeoPageKey): Promise<Metadata> {
  const page = seoPage(key);
  const { seo } = await readContent();
  return pageMetadata({ seo: seo[key], title: page.title, description: page.description, path: page.path });
}

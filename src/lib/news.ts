import { promises as fs } from "fs";
import path from "path";
import { posts as seed, type Post } from "@/content/news";

export type { Post };

const DATA_PATH = path.join(process.cwd(), "data", "news.json");

/** Mục đã lưu từ trước chưa có ảnh -> dùng ảnh mặc định cùng slug (ảnh admin upload vẫn ưu tiên). */
function withSeedImages(list: Post[]): Post[] {
  const images = new Map(seed.map((x) => [x.slug, x.image]));
  return list.map((x) => (x.image ? x : { ...x, image: images.get(x.slug) }));
}

export async function readNews(): Promise<Post[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? withSeedImages(parsed) : [...seed];
  } catch {
    return [...seed];
  }
}

export async function writeNews(list: Post[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(list, null, 2)}\n`, "utf-8");
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const list = await readNews();
  return list.find((p) => p.slug === slug);
}

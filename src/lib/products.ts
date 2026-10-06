import { promises as fs } from "fs";
import path from "path";
import { products as seed, type Product } from "@/content/products";

export type { Product };

const DATA_PATH = path.join(process.cwd(), "data", "products.json");

export async function readProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seed];
  } catch {
    return [...seed];
  }
}

export async function writeProducts(list: Product[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(list, null, 2)}\n`, "utf-8");
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const list = await readProducts();
  return list.find((p) => p.slug === slug);
}

export async function getProductsByGroup(group: string): Promise<Product[]> {
  const list = await readProducts();
  return list.filter((p) => p.group === group);
}

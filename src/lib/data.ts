import { cache } from "react";
import dealersSeed from "@/content/seed/dealers.json";
import leadsSeed from "@/content/seed/leads.json";
import lotsSeed from "@/content/seed/lots.json";
import newsSeed from "@/content/seed/news.json";
import productsSeed from "@/content/seed/products.json";
import promosSeed from "@/content/seed/promos.json";
import settingsSeed from "@/content/seed/settings.json";
import slidesSeed from "@/content/seed/slides.json";
import { todayVN } from "@/lib/catalog";
import { read, update } from "@/lib/store";
import type { Article, Dealer, Lead, Lot, Product, Promo, Settings, Slide } from "@/lib/types";

/**
 * Đại lý, lô gạo, khuyến mãi, tin và khách trong bản thiết kế là dữ liệu giả.
 * Chỉ dùng khi chạy thử (dev) hoặc khi đặt SAMPLE_DATA=1; web thật bắt đầu trống để Lam Sơn tự nhập.
 */
export const sampleData = process.env.SAMPLE_DATA === "1" || process.env.NODE_ENV !== "production";
const sample = <T>(seed: unknown): T[] => (sampleData ? (seed as T[]) : []);

const SEED = {
  products: productsSeed as unknown as Product[],
  slides: slidesSeed as Slide[],
  dealers: sample<Dealer>(dealersSeed),
  promos: sample<Promo>(promosSeed),
  lots: sample<Lot>(lotsSeed),
  news: sample<Article>(newsSeed),
  leads: sample<Lead>(leadsSeed),
};
export type ListName = keyof typeof SEED;
export type Item<K extends ListName> = (typeof SEED)[K][number];

export const readList = cache(<K extends ListName>(name: K) => read(name, SEED[name]) as Promise<Item<K>[]>);
export const updateList = <K extends ListName>(name: K, fn: (cur: Item<K>[]) => Item<K>[] | Promise<Item<K>[]>) =>
  update<Item<K>[]>(name, SEED[name] as Item<K>[], fn);

const SETTINGS = settingsSeed as unknown as Settings;
const fill = (s: Partial<Settings>): Settings => ({
  contact: { ...SETTINGS.contact, ...s.contact },
  seo: { ...SETTINGS.seo, ...s.seo },
  tracking: { ...SETTINGS.tracking, ...s.tracking },
  popup: { ...SETTINGS.popup, ...s.popup },
  film: s.film ?? SETTINGS.film,
  about: { ...SETTINGS.about, ...s.about },
});
export const readSettings = cache(async () => fill(await read<Partial<Settings>>("settings", {})));
export const updateSettings = async (fn: (cur: Settings) => Settings) => fill(await update<Partial<Settings>>("settings", {}, (cur) => fn(fill(cur))));

// ---------- dữ liệu cho trang công khai (đã bỏ mục ẩn) ----------
export const publicProducts = cache(async () => (await readList("products")).filter((p) => !p.hidden));
export const publicSlides = cache(async () => (await readList("slides")).filter((s) => s.on));
export const publicDealers = cache(async () => (await readList("dealers")).filter((d) => !d.hidden));
export const publicPromos = cache(async () => (await readList("promos")).filter((p) => !p.hidden));
/** Bài đã tới ngày đăng, mới nhất trước. */
export const publicNews = cache(async () => {
  const today = todayVN();
  return (await readList("news")).filter((n) => n.status === "pub" && n.date <= today).sort((a, b) => b.date.localeCompare(a.date));
});

export async function readLot(code: string): Promise<Lot | undefined> {
  return (await readList("lots")).find((l) => l.code === code);
}
export const countScan = (code: string) =>
  updateList("lots", (cur) => cur.map((l) => (l.code === code ? { ...l, scans: l.scans + 1 } : l)));

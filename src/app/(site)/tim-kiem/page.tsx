import type { Metadata } from "next";
import Search, { type SearchData } from "@/components/products/search";
import { dmy, newsCat, packsText } from "@/lib/catalog";
import { publicDealers, publicNews, publicProducts, readSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Tìm kiếm", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: PageProps<"/tim-kiem">) {
  const { q } = await searchParams;
  const [products, news, dealers, settings] = await Promise.all([publicProducts(), publicNews(), publicDealers(), readSettings()]);
  const data: SearchData = {
    products: products.map((p) => ({ slug: p.slug, name: p.name, line: p.line, short: p.short, packs: packsText(p.packs), img: p.images[0]?.src ?? "" })),
    news: news.map((n) => ({ slug: n.slug, title: n.title, date: dmy(n.date), cat: newsCat(n.cat).name, img: n.img, text: `${n.excerpt} ${n.lead} ${n.tags.map(([t]) => t).join(" ")}` })),
    dealers: dealers.map(({ id, name, type, prov, addr, phone }) => ({ id, name, type, prov, addr, phone })),
    hotline: settings.contact.hotline,
  };
  return <Search data={data} initial={typeof q === "string" ? q.slice(0, 80) : ""} />;
}

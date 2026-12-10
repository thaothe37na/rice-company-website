import Link from "next/link";
import { dmy, newsCat } from "@/lib/catalog";
import type { Article } from "@/lib/types";

export type CardData = Pick<Article, "slug" | "title" | "date" | "cat" | "img" | "alt">;

export const MetaCat = ({ cat }: { cat: Article["cat"] }) => {
  const c = newsCat(cat);
  return <span className="cat" style={{ ["--c" as string]: c.color }}>{c.name}</span>;
};

export function NewsCard({ n, className = "" }: { n: CardData; className?: string }) {
  return (
    <Link className={`ct-card ${className}`.trim()} href={`/tin-tuc/${n.slug}`}><span className="ph">{n.img && <img src={n.img} alt={n.alt} loading="lazy" />}</span>
      <span className="tx"><span className="meta">{dmy(n.date)} · <MetaCat cat={n.cat} /></span><b>{n.title}</b></span></Link>
  );
}

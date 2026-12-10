import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/content/article-body";
import { ReadProgress, Share } from "@/components/content/article-tools";
import { NewsCard } from "@/components/content/news-bits";
import JsonLd from "@/components/json-ld";
import { Crumb } from "@/components/products/bits";
import { LINES, dmy, newsCat, readMinutes } from "@/lib/catalog";
import { publicNews, publicProducts } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { BRAND, SITE_URL } from "@/lib/site";

type Props = PageProps<"/tin-tuc/[slug]">;
const find = async (props: Props) => {
  const { slug } = await props.params;
  return (await publicNews()).find((n) => n.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const n = await find(props);
  if (!n) return { title: "Không tìm thấy bài viết", robots: { index: false } };
  const m = pageMetadata({ seo: n.seo, title: `${n.title} | ${BRAND}`, description: n.excerpt || n.lead, path: `/tin-tuc/${n.slug}`, image: n.img || undefined });
  return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: n.date } };
}

export default async function ArticlePage(props: Props) {
  const n = await find(props);
  if (!n) notFound();
  const [all, products] = await Promise.all([publicNews(), publicProducts()]);
  const c = newsCat(n.cat);
  const others = all.filter((x) => x.slug !== n.slug);
  const related = [...others.filter((x) => x.cat === n.cat), ...others.filter((x) => x.cat !== n.cat)].slice(0, 3);
  const tags = n.tags.length ? n.tags : [[c.name, `/tin-tuc?muc=${c.id}`] as [string, string]];
  const cao = products.filter((p) => p.line === "cao-cap");
  const url = `${SITE_URL}/tin-tuc/${n.slug}`;
  return (
    <div className="ct-page">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsArticle", headline: n.title, description: n.excerpt || n.lead, datePublished: n.date, image: n.img ? [new URL(n.img, SITE_URL).href] : undefined, author: { "@type": "Organization", name: BRAND }, publisher: { "@type": "Organization", name: BRAND, logo: { "@type": "ImageObject", url: `${SITE_URL}/img/logo.png` } }, mainEntityOfPage: url }} />
      <ReadProgress target="ct-prose" />
      <article className="ct-art">
        <header className="wrap ct-art-head">
          <Crumb className="ct-crumb" items={[["Trang chủ", "/"], ["Tin tức", "/tin-tuc"], [c.name, `/tin-tuc?muc=${c.id}`]]} />
          <span className="eyebrow ct-art-cat m-only">{c.name}</span>
          <h1 className="h-display">{n.title}</h1>
          <span className="ct-art-meta"><Link className="pill d-only" href={`/tin-tuc?muc=${c.id}`}>{c.name}</Link><span>{dmy(n.date)}</span><span className="sep" aria-hidden="true" /><span>{readMinutes(`${n.lead} ${n.body}`)} phút đọc</span></span>
        </header>
        {n.img && <figure className="ct-art-hero"><img src={n.img} alt={n.alt} /></figure>}
        <div className="wrap ct-art-grid">
          <Share url={url} side />
          <div className="ct-art-main">
            <div className="ct-prose" id="ct-prose">
              {(n.lead || n.excerpt) && <p className="ct-lead">{n.lead || n.excerpt}</p>}
              <ArticleBody>{n.body}</ArticleBody>
            </div>
            <div className="ct-tags"><span>Chủ đề</span>{tags.map(([t, h]) => <Link key={t} href={h}>{t}</Link>)}</div>
            <Link className="ct-trace-m m-only" href="/truy-xuat"><span className="tx"><span className="k">Truy xuất nguồn gốc</span><b>Thử truy xuất một bao gạo</b><span className="b">Nhập mã lô hoặc quét QR</span></span><span className="qr"><img src="/img/canvas/qr-hat-gao.svg" alt="" /></span></Link>
            <Share url={url} />
          </div>
          <aside className="ct-aside d-only">
            <Link className="ct-trace-d" href="/truy-xuat"><span className="qr"><img src="/img/canvas/qr-hat-gao.svg" alt="" /></span><b>Truy xuất một bao gạo</b><span className="s">Nhập mã lô hoặc quét QR trên tem.</span><span className="btn btn-yellow btn-sm">Tra cứu ngay</span></Link>
            {cao.length > 0 && <div><b className="ct-aside-h">Gạo cao cấp</b>
              <div className="ct-aside-list">{cao.map((p) => <Link key={p.slug} href={`/san-pham/${p.slug}`}>{p.images[0] && <img src={p.images[0].src} alt="" loading="lazy" />}<span><span className="l">{LINES[p.line].name}</span><b>{p.name}</b></span></Link>)}</div>
              <Link className="link" style={{ display: "inline-block", marginTop: 14 }} href="/san-pham">Xem tất cả gạo</Link></div>}
          </aside>
        </div>
      </article>
      {related.length > 0 && <section className="ct-next"><div className="wrap">
        <div className="sec-head"><h2 className="h2">Đọc tiếp</h2><Link className="link" href="/tin-tuc"><span className="m-only">Tất cả tin</span><span className="d-only">Tất cả tin tức</span></Link></div>
        <div className="ct-cards ct-next-list">{related.map((x) => <NewsCard key={x.slug} n={x} />)}</div>
      </div></section>}
    </div>
  );
}

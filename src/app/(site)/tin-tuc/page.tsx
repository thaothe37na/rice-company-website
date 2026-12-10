import Link from "next/link";
import { MetaCat } from "@/components/content/news-bits";
import NewsList from "@/components/content/news-list";
import { Crumb } from "@/components/products/bits";
import Icon from "@/components/ui/icon";
import { NEWS_CATS, dmy } from "@/lib/catalog";
import { publicNews } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

export const generateMetadata = () => pageSeo("tin-tuc");

export default async function NewsPage({ searchParams }: PageProps<"/tin-tuc">) {
  const { muc } = await searchParams;
  const cat = NEWS_CATS.find((c) => c.id === muc)?.id;
  const all = await publicNews();
  const list = cat ? all.filter((n) => n.cat === cat) : all;
  const [f, ...rest] = list;
  const cards = rest.map(({ slug, title, date, cat, img, alt }) => ({ slug, title, date, cat, img, alt }));
  return (
    <div className="ct-page">
      <section className="wrap ct-intro">
        <Crumb className="ct-crumb" items={[["Trang chủ", "/"], ["Tin tức"]]} />
        <div className="ct-intro-g"><h1 className="h-display">Tin lúa gạo</h1>
          <p className="lead"><span className="m-only">Giá lúa gạo, mùa vụ và hoạt động của Lam Sơn Thái Bình.</span><span className="d-only">Giá lúa gạo, phòng trừ dịch bệnh, xuất khẩu, món ngon từ gạo và hoạt động của công ty.</span></p></div>
        <nav className="ct-cats" aria-label="Chuyên mục">
          {[{ id: undefined, name: "Tất cả" }, ...NEWS_CATS].map((c) => <Link key={c.name} href={c.id ? `/tin-tuc?muc=${c.id}` : "/tin-tuc"} scroll={false} className={c.id === cat ? "on" : undefined} aria-current={c.id === cat ? "page" : undefined}>{c.name}</Link>)}
        </nav>
      </section>
      <section className="wrap ct-news">
        {f ? (
          <Link className="ct-feat" href={`/tin-tuc/${f.slug}`}><span className="ph">{f.img && <img src={f.img} alt={f.alt} />}</span>
            <span className="tx"><span className="meta"><span className="pill d-only">Bài nổi bật</span>{dmy(f.date)} · <MetaCat cat={f.cat} /></span><b>{f.title}</b>
              <span className="ex d-only">{f.excerpt}</span><span className="go d-only">Đọc bài<Icon name="arrow" size={16} sw={2.2} /></span></span></Link>
        ) : (
          <div className="ct-empty"><b>{cat ? "Chưa có bài trong mục này" : "Chưa có bài viết"}</b><span>Bài mới được đăng theo mùa vụ. {cat ? "Xem các mục khác trong lúc chờ." : "Xem các loại gạo trong lúc chờ."}</span><Link className="btn btn-green btn-sm" href={cat ? "/tin-tuc" : "/san-pham"}>{cat ? "Xem tất cả tin" : "Xem sản phẩm"}</Link></div>
        )}
        {f && <NewsList key={cat ?? "all"} items={cards} total={list.length} />}
      </section>
    </div>
  );
}

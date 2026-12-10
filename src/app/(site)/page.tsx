import Link from "next/link";
import Hero from "@/components/home/hero";
import Shelf from "@/components/home/shelf";
import Story from "@/components/home/story";
import TraceBox from "@/components/home/trace-box";
import Icon from "@/components/ui/icon";
import { LINE_LIST, PROVINCES, dmy, newsCat, telHref } from "@/lib/catalog";
import { publicDealers, publicNews, publicProducts, publicSlides, readList, readSettings } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

export const generateMetadata = () => pageSeo("trang-chu");

export default async function Home() {
  const [slides, products, dealers, news, lots, settings] = await Promise.all([publicSlides(), publicProducts(), publicDealers(), publicNews(), readList("lots"), readSettings()]);
  const stats = settings.about.stats;
  const facts = stats.length > 1 ? [stats[0], stats[stats.length - 1]] : stats;
  const lot = lots[0];
  const lotProduct = lot && products.find((p) => p.slug === lot.product);
  const lines = LINE_LIST.filter((L) => products.some((p) => p.line === L.id)).length;
  const provs = PROVINCES.filter((p) => dealers.some((d) => d.prov === p)).slice(0, 4);
  return (
    <>
      <div className="hb-top">
        <Hero slides={slides} film={!!settings.film} />
        <TraceBox sample={lot?.code} />
      </div>

      <section className="wrap hb-facts" aria-label="Lam Sơn trong vài con số">
        {facts.map(([n, t]) => <div key={t}><b>{n}</b><span>{t}</span></div>)}
        <div><b>{products.length} loại</b><span>gạo trong {lines} dòng sản phẩm</span></div>
        <div><b>1 mã QR</b><span>trên mỗi bao, tra tới lô sản xuất</span></div>
      </section>

      <section className="hb-sec wrap" aria-labelledby="hb-shelf-h">
        <Shelf items={products.map((p) => ({ slug: p.slug, name: p.name, line: p.line, short: p.short, packs: p.packs, taste: p.taste, img: p.images[0]?.src ?? "", alt: p.images[0]?.alt ?? p.name }))} />
      </section>

      <Story sample={lot?.code} />

      <section className="hm-trace hb-trace-band" aria-label="Truy xuất nguồn gốc">
        <div className="hm-trace-in">
          <div><span className="eyebrow" style={{ color: "var(--yellow-on-green)" }}>Truy xuất nguồn gốc</span>
            <h2 className="h-display">Quét mã trên bao, biết hạt gạo đi từ đâu</h2>
            <p>Mỗi bao gạo có mã QR riêng. Trang kết quả cho xem cánh đồng, ngày gặt, ngày xay xát và phiếu kiểm nghiệm của chính lô gạo đó.</p>
            <span className="hb-band-cta"><Link className="btn btn-yellow" href="/truy-xuat/quet"><Icon name="camera" size={17} />Quét mã bằng camera</Link><Link className="btn btn-ghost" href="/truy-xuat">Nhập mã lô</Link></span>
          </div>
          <div className="hm-qr"><div className="qr-box"><img src="/img/canvas/qr-hat-gao.svg" alt="Mã QR ghép từ những hạt gạo" loading="lazy" /><span className="scan" aria-hidden="true" /></div>
            {lot && lotProduct && <div className="qr-card"><span className="ok"><Icon name="check" size={14} sw={3} />Sản phẩm chính hãng</span><b>{lotProduct.name} · lô {lot.code.split("-").pop()}</b><span className="muted">{lot.area} · gặt {dmy(lot.harvest).slice(0, 5)} · đóng gói {dmy(lot.packed)}</span></div>}</div>
        </div>
      </section>

      <section className="hb-sec wrap hb-duo">
        <Link className="hb-film" href={settings.film ? "/gioi-thieu?phim=1" : "/gioi-thieu"}><img src={settings.about.filmImg} alt="Dây chuyền xay xát trong nhà máy" loading="lazy" />
          {settings.film && <span className="play"><Icon name="play" size={26} /></span>}
          <span className="tx"><b>{settings.about.filmTitle}</b><span>{settings.film ? settings.about.filmSub : "Câu chuyện Công ty Cổ phần Lam Sơn Thái Bình"}</span></span></Link>
        <div className="hb-dl"><h2 className="h2">Mua gạo ở gần nhà</h2><p className="lead">Đại lý và cửa hàng tại các tỉnh miền Bắc.</p>
          {dealers.length ? (
            <>
              <div className="chips">{provs.map((p) => <Link key={p} className="chip" href={`/dai-ly?tinh=${encodeURIComponent(p)}`}>{p}</Link>)}</div>
              <div className="hb-dl-list">{dealers.slice(0, 3).map((d) => <div className="row" key={d.id}><span><b>{d.name}</b><span className="muted">{d.prov} · {d.addr}</span></span><a className="ph-no" href={telHref(d.phone)}>{d.phone}</a></div>)}</div>
              <Link className="link" href="/dai-ly">Xem tất cả đại lý <Icon name="arrow" size={15} sw={2.2} /></Link>
            </>
          ) : (
            <div className="hb-dl-list"><div className="row"><span><b>Gọi phòng kinh doanh</b><span className="muted">Lam Sơn chỉ nơi mua gần bạn nhất hoặc giao tận nơi</span></span><a className="ph-no" href={telHref(settings.contact.hotline)}>{settings.contact.hotline}</a></div></div>
          )}</div>
      </section>

      {news.length > 0 && (
        <section className="hb-sec wrap">
          <div className="sec-head"><h2 className="h2">Tin lúa gạo</h2><Link className="link" href="/tin-tuc">Tất cả tin tức</Link></div>
          <div className="hb-news">{news.slice(0, 3).map((n) => <Link className="hb-n" key={n.slug} href={`/tin-tuc/${n.slug}`}><div className="ph"><img src={n.img} alt="" loading="lazy" /></div><span className="dt">{dmy(n.date)} · {newsCat(n.cat).name}</span><b>{n.title}</b></Link>)}</div>
        </section>
      )}
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/json-ld";
import Markdown from "@/components/markdown";
import { Crumb, Meter, TASTE_KEYS, TASTE_WORDS } from "@/components/products/bits";
import { Gallery, InfoTabs, Packs } from "@/components/products/detail-parts";
import Icon from "@/components/ui/icon";
import { LINES, LINE_LIST, bareName, packsText, zaloHref } from "@/lib/catalog";
import { publicProducts, readList, readSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { BRAND, SITE_URL } from "@/lib/site";
import type { Product } from "@/lib/types";

type Props = PageProps<"/san-pham/[slug]">;
const find = async (props: Props) => {
  const { slug } = await props.params;
  return (await publicProducts()).find((p) => p.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  if (!p) return { title: "Không tìm thấy loại gạo này" };
  return pageMetadata({ seo: p.seo, title: `${p.name} | ${BRAND}`, description: `${p.lead} Quy cách: ${packsText(p.packs)}.`, path: `/san-pham/${p.slug}`, image: p.images[0]?.src });
}

/** Gạo cùng dòng trước, thiếu thì lấy xen kẽ các dòng khác cho đủ bốn. */
function related(p: Product, all: Product[]): Product[] {
  const out = all.filter((x) => x.line === p.line && x.slug !== p.slug);
  const others = LINE_LIST.filter((L) => L.id !== p.line).map((L) => all.filter((x) => x.line === L.id));
  for (let i = 0; out.length < 4 && i < 4; i++) for (const g of others) if (g[i] && out.length < 4) out.push(g[i]);
  return out.slice(0, 4);
}

export default async function ProductPage(props: Props) {
  const p = await find(props);
  if (!p) notFound();
  const [all, lots, settings] = await Promise.all([publicProducts(), readList("lots"), readSettings()]);
  const L = LINES[p.line];
  const R = related(p, all);
  const same = R.length > 1 && R.slice(0, 2).every((x) => x.line === p.line);
  const lot = lots.find((l) => l.product === p.slug)?.code;

  const desc = <Markdown content={p.desc} className="sp-desc" />;
  const specs = p.specs.length > 0 && <div className="sp-specs">{p.specs.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>;
  const cook = p.cook.length > 0 && <ol className="sp-cook">{p.cook.map((c, i) => <li key={c}><span className="n">{String(i + 1).padStart(2, "0")}</span><span>{c}</span></li>)}</ol>;
  const certs = (big: boolean) => (
    <div className="sp-certs">
      {p.docs.length
        ? p.docs.map((d) => <div className="sp-cert" key={d.url}><span className="ico"><Icon name="check" size={19} /></span><span className="tx"><b>{d.name}</b><span>Bản PDF</span></span><a className="sp-cert-go" href={d.url} target="_blank" rel="noopener noreferrer" aria-label={`Mở ${d.name}`}>{big ? "PDF" : "Xem"}</a></div>)
        : <p className="muted">Hồ sơ của loại gạo này đang được cập nhật. Cần bản sao, gọi phòng kinh doanh <a href={zaloHref(settings.contact)} target="_blank" rel="noopener noreferrer">qua Zalo</a>.</p>}
    </div>
  );

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.lead, category: L.group, brand: { "@type": "Brand", name: BRAND }, image: p.images.map((x) => new URL(x.src, SITE_URL).href), url: `${SITE_URL}/san-pham/${p.slug}` }} />
      <section className="wrap sp-d">
        <Crumb items={[["Trang chủ", "/"], ["Sản phẩm", "/san-pham"], [p.name]]} />
        <div className="sp-d-grid">
          <Gallery images={p.images} line={L} />
          <div className="sp-d-info">
            <span className="sp-d-line" style={{ color: L.color }}><span className="dot sp-d-dot" style={{ background: L.dot }} /><span className="m-only">{L.group}</span><span className="d-only">{p.line === "cao-cap" ? "Gạo ăn cao cấp, chuyển đổi hữu cơ" : L.group}</span></span>
            <h1 className="h-display">{p.name}</h1>
            <p className="lead sp-d-lead">{p.lead}</p>
            <div className="sp-taste" role="list" aria-label="Hương vị">{TASTE_KEYS.map((k, i) => <div role="listitem" key={k}><b>{k}</b><Meter n={p.taste[i]} label={k} /><span>{TASTE_WORDS[k][p.taste[i]]}</span></div>)}</div>
            <Packs packs={p.packs} initial={p.defaultPack} />
            <div className="sp-cta">
              <Link className="btn btn-green sp-cta-dl" href="/dai-ly"><Icon name="pin" size={18} />Tìm đại lý gần bạn</Link>
              <Link className="btn btn-yellow" href={`/lien-he?gao=${p.slug}#bao-gia`}>Nhận báo giá sỉ</Link>
              <a className="btn btn-soft sp-cta-zalo" href={zaloHref(settings.contact)} target="_blank" rel="noopener noreferrer" aria-label="Hỏi qua Zalo" title="Hỏi qua Zalo"><span className="z" aria-hidden="true">Zalo</span><span className="t">Hỏi qua Zalo</span></a>
            </div>
            <Link className="sp-trace" href={lot ? `/truy-xuat/${lot}` : "/truy-xuat"}>
              <span className="qr"><img src="/img/canvas/qr-hat-gao.svg" alt="Mã QR trên bao gạo" /></span>
              <span className="tx"><span className="eb">Truy xuất nguồn gốc</span><b>Mỗi bao có mã truy xuất</b>
                <span>{lot ? `Xem thử lô ${lot}: vùng trồng, ngày gặt, phiếu kiểm nghiệm.` : "Nhập mã lô in trên bao để xem vùng trồng, ngày gặt, phiếu kiểm nghiệm."}</span></span>
              <span className="go"><Icon name="arrow" size={20} sw={2.2} /></span>
            </Link>
          </div>
        </div>
      </section>

      <InfoTabs tabs={[
        { id: "desc", label: "Mô tả", body: <>{desc}{specs}</> },
        ...(cook ? [{ id: "cook", label: "Cách nấu ngon", body: <><img className="sp-panel-img" src="/img/bat-com-trang.jpg" alt={`Bát cơm ${bareName(p)} vừa nấu`} loading="lazy" />{cook}</> }] : []),
        { id: "cert", label: "Chứng nhận", body: certs(false) },
      ]} />

      <section className="wrap sp-about">
        <div><h2 className="h2">Về {p.name[0].toLocaleLowerCase("vi") + p.name.slice(1)} của Lam Sơn</h2>
          <div className="sp-about-p">{desc}</div>
          {specs}
          {cook && <><h3>Cách nấu ngon</h3>{cook}</>}</div>
        <div><img className="sp-about-img" src="/img/bat-com-trang.jpg" alt="Bát cơm trắng dẻo thơm" loading="lazy" />
          <h3>Chứng nhận</h3>{certs(true)}</div>
      </section>

      <section className="sp-rel"><div className="wrap sp-rel-in">
        <div className="sec-head"><h2 className="h2"><span className="m-only">{same ? `Cùng dòng ${L.short.toLocaleLowerCase("vi")}` : "Gạo khác của Lam Sơn"}</span><span className="d-only">Gạo khác của Lam Sơn</span></h2>
          <Link className="link m-only" href={same ? `/san-pham?dong=${p.line}` : "/san-pham"}>Xem tất cả</Link><Link className="link d-only" href="/san-pham">Xem tất cả {all.length} loại gạo</Link></div>
        <div className="sp-rel-grid">{R.map((x) => { const X = LINES[x.line]; return (
          <Link className="sp-rc" key={x.slug} href={`/san-pham/${x.slug}`}><div className="ph">{x.images[0] && <img src={x.images[0].src} alt={x.images[0].alt} loading="lazy" />}</div>
            <span className="ln" style={{ color: X.color }}>{X.name}</span><b>{x.name}</b><span className="sh">{x.short}</span></Link>); })}</div>
      </div></section>
    </>
  );
}

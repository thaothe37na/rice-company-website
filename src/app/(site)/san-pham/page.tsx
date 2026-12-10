import Link from "next/link";
import { Crumb, Meter, TASTE_KEYS } from "@/components/products/bits";
import Icon from "@/components/ui/icon";
import { LINES, LINE_LIST, bareName, isLine, packsText, type Line } from "@/lib/catalog";
import { publicProducts } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";
import type { LineId, Product } from "@/lib/types";

export const generateMetadata = () => pageSeo("san-pham");

const GROUP: Record<LineId, { tag: string; mNote: string; dNote: string; badge: string; photo: string; img: string; alt: string; tileTitle: string; tileText: string }> = {
  "cao-cap": { tag: "Chuyển đổi hữu cơ", mNote: "Chuyển đổi hữu cơ, cho bữa cơm gia đình.", dNote: "Cho bữa cơm gia đình. Ruộng canh tác chuyển đổi hữu cơ.", badge: "Chuyển đổi hữu cơ", photo: "/img/bong-lua-vang.jpg", img: "/img/bong-lua-vang.jpg", alt: "Bông lúa chín vàng, dòng gạo cao cấp", tileTitle: "Báo giá cho đại lý", tileText: "Gạo túi, gạo bao cho đại lý, cửa hàng và siêu thị." },
  "bep-an": { tag: "Bếp tập thể", mNote: "Ổn định theo lô cho bếp tập thể, trường học.", dNote: "Chất lượng đều theo lô cho bếp tập thể, trường học, khu công nghiệp.", badge: "Giá theo hợp đồng", photo: "/img/nhom-bep-an.webp", img: "/img/hero-bat-com.jpg", alt: "Bát cơm trắng dẻo thơm", tileTitle: "Báo giá cho bếp ăn", tileText: "Chất lượng đều theo lô, giá theo hợp đồng cho bếp tập thể, trường học." },
  "lam-hang": { tag: "Nhà phân phối", mNote: "Số lượng lớn cho nhà phân phối, đóng bao theo yêu cầu.", dNote: "Số lượng lớn cho nhà phân phối, đóng bao theo yêu cầu.", badge: "Đóng bao theo nhãn riêng", photo: "/img/nhom-lam-hang.webp", img: "/img/nha-may-xay-xat.webp", alt: "Dây chuyền xay xát tại nhà máy Đông Hưng", tileTitle: "Cần gạo theo đơn riêng?", tileText: "Đóng bao theo thương hiệu, số lượng lớn, giao tận kho trong khu vực miền Bắc." },
};

function Card({ p, lead }: { p: Product; lead: boolean }) {
  const img = p.images[0];
  return (
    <Link className={`sp-card${lead ? " lead" : ""}`} href={`/san-pham/${p.slug}`}>
      <div className="ph sp-card-ph">{img && <img src={img.src} alt={img.alt} loading="lazy" />}<span className="tag-qr"><span style={{ color: "var(--green)" }}><Icon name="qr" size={13} sw={2.2} /></span>Có mã truy xuất</span></div>
      <span className="sp-card-row"><b className="sp-card-nm">{p.name}</b><span className="sp-card-pk">{packsText(p.packs)}</span></span>
      <span className="sp-card-sh">{p.short}</span>
      <span className="sp-card-ft"><span className="pk">{packsText(p.packs)}</span><span className="go">Chi tiết<Icon name="chevRight" size={15} sw={2.2} /></span></span>
    </Link>
  );
}

function Group({ L, items }: { L: Line; items: Product[] }) {
  const G = GROUP[L.id];
  if (!items.length) return null;
  return (
    <section className="wrap sp-grp" aria-label={L.group}>
      <div className="sp-grp-side">
        <img className="sp-grp-big" src={G.img} alt={G.alt} loading="lazy" />
        <div className="sp-grp-head"><img className="sp-grp-ico" src={G.photo} alt="" />
          <span><span className="sp-grp-tag" style={{ color: L.color }}><span className="dot" style={{ background: L.dot }} />{G.tag} · {items.length} loại</span>
            <h2 className="sp-grp-nm"><span className="dot" style={{ background: L.dot }} />{L.group}</h2></span></div>
        <p className="sp-grp-note m">{G.mNote}</p><p className="sp-grp-note d">{G.dNote}</p>
        <span className="sp-grp-badge" style={{ color: L.color }}><Icon name="check" size={15} sw={2.6} />{G.badge}</span>
      </div>
      <div className="sp-grid">
        {items.map((p, i) => <Card key={p.slug} p={p} lead={items.length % 2 === 1 && i === 0} />)}
        {items.length < 3 && <div className="sp-tile"><span><b>{G.tileTitle}</b><span>{G.tileText}</span></span><Link className="btn btn-green" href="/lien-he">Nhận báo giá sỉ</Link></div>}
      </div>
    </section>
  );
}

export default async function ProductsPage({ searchParams }: PageProps<"/san-pham">) {
  const { dong } = await searchParams;
  const line = isLine(dong) ? dong : "";
  const products = await publicProducts();
  const filters = [["", "Tất cả"] as const, ...LINE_LIST.map((L) => [L.id, L.short] as const)];
  const of = (id: LineId) => products.filter((p) => p.line === id);
  const lines = LINE_LIST.filter((L) => of(L.id).length).length;
  return (
    <>
      <section className="wrap sp-top">
        <Crumb items={[["Trang chủ", "/"], ["Sản phẩm"]]} />
        <div className="sp-top-grid"><h1 className="h-display">Gạo Lam Sơn</h1>
          <p className="lead">{products.length} loại gạo xay xát tại nhà máy Đông Hưng, chia {lines} dòng theo cách bạn dùng: cơm nhà, bếp ăn tập thể, hay làm hàng phân phối.</p></div>
        <div className="sp-hero"><img src="/img/dong-lua-xa.jpg" alt="Cánh đồng lúa rộng ở đồng bằng Bắc Bộ" />
          <span className="sp-legend"><span><span className="dot" style={{ background: "var(--cao-cap-dot)" }} />Cao cấp</span><span><span className="dot" style={{ background: "var(--bep-an-dot)" }} />Bếp ăn</span><span><span className="dot" style={{ background: "#fff" }} />Làm hàng</span></span></div>
        <nav className="tabs sp-tabs" aria-label="Lọc theo dòng gạo">
          {filters.map(([id, t]) => <Link key={id} className={`tab${id === line ? " on" : ""}`} aria-current={id === line ? "true" : undefined} href={id ? `/san-pham?dong=${id}` : "/san-pham"} scroll={false}>{t}<span className="n">{id ? of(id).length : products.length}</span></Link>)}
        </nav>
      </section>

      {LINE_LIST.filter((L) => !line || L.id === line).map((L) => <Group key={L.id} L={L} items={of(L.id)} />)}

      <section className="sp-cmp" id="so-sanh" aria-labelledby="sp-cmp-t"><div className="wrap sp-cmp-in">
        <div className="sp-cmp-head"><div><h2 className="h2" id="sp-cmp-t">So sánh nhanh<span className="d-only"> {products.length} loại gạo</span></h2>
          <p className="lead">Đánh giá theo cảm nhận khi nấu, 5 vạch là nhiều nhất.</p></div>
          <span className="sp-cmp-key"><span className="sp-meter"><i className="on" /><i className="on" /><i /></span>Mỗi vạch là một mức</span></div>
        <div className="sp-cmp-t" role="table" aria-label={`So sánh ${products.length} loại gạo`}>
          <div className="sp-cmp-r sp-cmp-h" role="row"><span role="columnheader">Loại gạo</span><span className="c-line" role="columnheader">Dòng</span>{TASTE_KEYS.map((k) => <span key={k} role="columnheader">{k}</span>)}<span className="c-pk" role="columnheader">Quy cách</span></div>
          {products.map((p) => {
            const L = LINES[p.line];
            const b = bareName(p);
            return (
              <Link key={p.slug} className={`sp-cmp-r${line && line !== p.line ? " dim" : ""}`} role="row" href={`/san-pham/${p.slug}`}>
                <span className="c-name" role="cell">{p.images[0] && <img src={p.images[0].src} alt="" loading="lazy" />}<span><b><span className="dot" style={{ background: L.dot }} /><span>{b === b.toLocaleLowerCase("vi") ? p.name : <><span className="d-only">Gạo </span>{b}</>}</span></b><small>{packsText(p.packs)}</small></span></span>
                <span className="c-line" role="cell" style={{ color: L.color }}><span className="dot" style={{ background: L.dot }} />{L.short}</span>
                {TASTE_KEYS.map((k, i) => <span key={k} role="cell"><Meter n={p.taste[i]} label={k} /></span>)}
                <span className="c-pk" role="cell">{packsText(p.packs)}</span>
              </Link>
            );
          })}
        </div>
      </div></section>

      <section className="wrap sp-help"><div className="sp-help-in">
        <div className="sp-help-tx"><span className="eyebrow">Tư vấn chọn gạo</span>
          <h2 className="h-display">Chưa biết chọn loại nào?</h2>
          <p>Gọi phòng kinh doanh để được tư vấn theo bữa ăn, số lượng và ngân sách, hoặc tìm đại lý gần bạn để mua thử.</p>
          <span className="sp-help-btns"><Link className="btn btn-yellow" href="/lien-he">Nhận tư vấn</Link><Link className="btn btn-soft alt" href="/dai-ly">Tìm đại lý</Link></span></div>
        <div className="sp-help-pic"><img src="/img/bat-com-trang.jpg" alt="Bát cơm trắng nấu từ gạo Lam Sơn" loading="lazy" /></div>
      </div></section>
    </>
  );
}

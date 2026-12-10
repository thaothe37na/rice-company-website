import type { CSSProperties } from "react";
import Link from "next/link";
import Film from "@/components/content/film";
import { Crumb } from "@/components/products/bits";
import { TIcon } from "@/components/trace/bits";
import Icon from "@/components/ui/icon";
import { telHref, youtubeId } from "@/lib/catalog";
import { publicProducts, readSettings } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

export const generateMetadata = () => pageSeo("gioi-thieu");

const STAGES = ["Sấy lúa về độ ẩm chuẩn", "Xay xát", "Tách màu", "Đánh bóng", "Đóng gói, gắn mã truy xuất"];

export default async function AboutPage({ searchParams }: PageProps<"/gioi-thieu">) {
  const { phim } = await searchParams;
  const [products, settings] = await Promise.all([publicProducts(), readSettings()]);
  const C = settings.contact;
  const film = youtubeId(settings.film);
  const A = settings.about;
  const stats = [...A.stats, [String(products.length), `Loại gạo trong ${new Set(products.map((p) => p.line)).size} dòng`]];
  return (
    <div className="ct-page ct-about">
      <section className="wrap ct-intro">
        <Crumb className="ct-crumb" items={[["Trang chủ", "/"], ["Về chúng tôi"]]} />
        <div className="ct-intro-g"><h1 className="h-display">Ba mươi năm làm gạo giữa đồng lúa</h1>
          <p className="lead">Từ năm 1996, Lam Sơn Thái Bình xay xát, đánh bóng và đóng gói gạo ngay tại Đông Hưng, nơi bốn bề là ruộng lúa của đồng bằng Bắc Bộ.</p></div>
      </section>

      <section className="ct-hero" aria-label="Nhà máy Lam Sơn nhìn từ trên cao">
        <div className="ct-hero-ph"><img src="/img/hero-dai-dien.webp" alt="Nhà máy Lam Sơn Thái Bình nhìn từ trên cao" /></div>
        <span className="ct-hero-cap d-only"><span className="dot" style={{ background: "var(--yellow)", width: 8, height: 8 }} />Nhà máy tại Cụm công nghiệp Xuân Động, Đông Hưng</span>
        <span className="ct-badge m-only" aria-label="30 năm làm gạo"><span><b>30</b><span>năm làm gạo</span></span></span>
      </section>

      <section className="wrap ct-stats">{stats.map(([b, s]) => <div key={s}><b>{b}</b><span>{s}</span></div>)}</section>

      <section className="wrap ct-story">
        <div><h2 className="h2">Câu chuyện của một nhà máy giữa đồng</h2>
          <dl className="ct-dl"><div><dt>Tên công ty</dt><dd>{C.company}</dd></div><div><dt>Mã số thuế</dt><dd>{C.tax}</dd></div><div><dt>Địa chỉ</dt><dd>{C.address}</dd></div></dl></div>
        <div className="ct-story-tx">
          <p className="ct-story-lead">Năm 1996, Lam Sơn Thái Bình bắt đầu xay xát thóc lúa cho bà con quanh vùng Đông Hưng.</p>
          <p>Ba mươi năm sau, nhà máy chiếm khoảng một phần ba sản lượng gạo xay xát của tỉnh.</p>
          <p>Lúa về kho từ những cánh đồng liên kết quanh nhà máy, được sấy, xay xát, tách màu và đánh bóng trên dây chuyền của công ty. Từ năm 2026, mỗi bao gạo được gắn mã truy xuất tới tận lô.</p>
        </div>
      </section>

      {film && <section className="wrap ct-film-sec"><Film id={film} title={A.filmTitle} sub={A.filmSub} img={A.filmImg} autoOpen={phim === "1"} /></section>}

      {A.miles.length > 0 && <section className="ct-time"><div className="wrap">
        <div className="ct-time-head"><h2 className="h2">Chặng đường</h2></div>
        <ol className="ct-miles" style={{ "--n": A.miles.length } as CSSProperties}>{A.miles.map(([y, t, d], i) => <li key={y + t} className={`real ${i === 0 ? "first" : i === A.miles.length - 1 ? "last" : ""}`}><span className="yr"><span className="pt" aria-hidden="true" />{y}</span><span className="tx"><b>{t}</b><span>{d}</span></span></li>)}</ol>
      </div></section>}

      <section className="ct-values"><div className="wrap">
        <div className="ct-arch m-only"><div className="arch"><img src="/img/hero-cay-lua.jpg" alt="Nông dân cấy lúa trên đồng" loading="lazy" /></div><div className="coin"><img src="/img/hat-gao.jpg" alt="Hạt gạo" loading="lazy" /></div></div>
        <h2 className="h2"><span className="m-only">Điều chúng tôi giữ</span><span className="d-only">Sứ mệnh, tầm nhìn, giá trị</span></h2>
        <div className="ct-vals">
          <div><h3>Sứ mệnh</h3><p>Đưa hạt gạo ngon của đồng bằng Bắc Bộ tới bữa cơm mỗi nhà, rõ nguồn gốc tới từng bao.</p></div>
          <div><h3>Tầm nhìn</h3><p>Trở thành nhà cung cấp gạo được tin cậy nhất của miền Bắc.</p></div>
          <div><h3>Giá trị</h3><p>Giữ chữ tín với nông dân và khách hàng. Làm thật, ghi rõ, không hứa quá.</p></div>
        </div>
      </div></section>

      <section className="wrap ct-factory">
        <div className="ct-gal"><img src="/img/nha-may-xay-xat.webp" alt="Dây chuyền xay xát tại nhà máy" loading="lazy" />
          <div className="d-only"><img src="/img/video-poster.webp" alt="Máy tách màu hạt gạo" loading="lazy" /><img src="/img/vung-trong-nha-may.webp" alt="Kho và nhà xưởng giữa cánh đồng" loading="lazy" /></div></div>
        <div className="ct-factory-tx">
          <h2 className="h2">Nhà máy và năng lực</h2>
          <p className="lead">Sấy, xay xát, tách màu, đánh bóng và đóng gói khép kín tại Đông Hưng.</p>
          <ol className="ct-stages">{STAGES.map((t, i) => <li key={t}><span>0{i + 1}</span><b>{t}</b></li>)}</ol>
          {A.certs.length > 0 && <div className="ct-certs-m m-only">{A.certs.map((c) => <a key={c.url} href={c.url} target="_blank"><span className="ic"><TIcon name="docLines" size={20} /></span><span><b>{c.name}</b><span>Mở file PDF</span></span><Icon name="chevRight" size={16} /></a>)}</div>}
        </div>
      </section>

      <section className="wrap ct-zones" id="vung-trong">
        <div><h2 className="h2">Vùng trồng và đại điền liên kết</h2>
          <p className="lead">Ruộng liên kết tại Thái Bình và Hưng Yên, cách nhà máy không xa<span className="d-only">, nên lúa về kho nhanh và theo dõi được từng vụ</span>.</p>
          <div className="ct-zone-list d-only">{A.zones.map(([n, d]) => <div key={n}><b>{n}</b><span>{d}</span></div>)}</div></div>
        <div className="ct-zone-gal"><img className="big" src="/img/dong-lua-xa.jpg" alt="Cánh đồng lúa rộng ở Thái Bình" loading="lazy" /><img src="/img/lua-xanh.jpg" alt="Lúa xanh đang trổ" loading="lazy" />
          <img className="m-only" src="/img/bong-lua-vang.jpg" alt="Bông lúa chín vàng" loading="lazy" /><img className="d-only" src="/img/hero-cay-lua.jpg" alt="Nông dân cấy lúa" loading="lazy" /></div>
        <div className="ct-areas m-only">{A.zones.map(([n]) => <span key={n}><Icon name="pin" size={13} sw={2.2} />{n}</span>)}</div>
      </section>

      {A.certs.length > 0 && <section className="wrap ct-certs d-only">
        <div className="ct-sec-head"><h2 className="h2">Chứng nhận và hồ sơ năng lực</h2></div>
        <div className="ct-cert-grid">{A.certs.map((c) => <a key={c.url} href={c.url} target="_blank"><span className="ph-doc"><TIcon name="docLines" size={44} sw={1.4} /></span><b>{c.name}</b><span className="go">Xem PDF<Icon name="arrow" size={14} sw={2.2} /></span></a>)}</div>
      </section>}

      {A.partners.length > 0 && <section className="wrap ct-partners">
        <h2 className="h2"><span className="m-only">Đối tác</span><span className="d-only">Đối tác và khách hàng tiêu biểu</span></h2>
        <div className="ct-logos" style={{ "--n": Math.min(6, A.partners.length) } as CSSProperties}>{A.partners.map((p) => {
          const inner = p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : p.name;
          return p.url ? <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" title={p.name}>{inner}</a> : <span key={p.name}>{inner}</span>;
        })}</div>
      </section>}

      <section className="ct-visit">
        <img className="ct-visit-img m-only" src="/img/vung-trong-nha-may.webp" alt="Nhà máy Lam Sơn giữa cánh đồng" loading="lazy" />
        <div className="ct-visit-in">
          <div><span className="eyebrow" style={{ color: "var(--yellow-on-green)" }}><span className="m-only">Đông Hưng, Hưng Yên</span><span className="d-only">Nhà máy Đông Hưng</span></span>
            <h2 className="h-display">Ghé thăm nhà máy</h2>
            <p>{C.address}. Gọi trước để được đón tiếp.</p>
            <span className="ct-visit-cta"><Link className="btn btn-yellow" href="/lien-he">Liên hệ đặt lịch</Link><a className="btn btn-ghost d-only" href={telHref(C.hotline)}>{C.hotline}</a></span></div>
          <img className="d-only" src="/img/hero-dong-vang-2.jpg" alt="Cánh đồng lúa chín quanh nhà máy" loading="lazy" />
        </div>
      </section>
    </div>
  );
}

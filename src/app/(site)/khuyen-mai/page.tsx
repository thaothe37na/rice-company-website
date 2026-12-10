import Link from "next/link";
import { Pic } from "@/components/company/bits";
import { Crumb } from "@/components/products/bits";
import { PopupButton } from "@/components/shell/popup";
import Icon from "@/components/ui/icon";
import { PROMO_COLORS, isPlaceholder, promoDates, promoStatus, telHref, todayVN, type PromoStatus } from "@/lib/catalog";
import { publicPromos, readSettings } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";
import type { Promo } from "@/lib/types";

export const generateMetadata = () => pageSeo("khuyen-mai");

const LIVE: Record<PromoStatus, [string, string]> = { ended: ["var(--muted)", "Đã kết thúc"], soon: ["var(--cao-cap-dot)", "Sắp diễn ra"], now: ["var(--green)", "Đang diễn ra"] };
const SERVICES = [
  ["01", "Đóng bao theo thương hiệu riêng", "In bao theo nhãn của nhà phân phối, đủ thông tin truy xuất."],
  ["02", "Cung cấp gạo bếp ăn theo hợp đồng", "Giao định kỳ, chất lượng đều giữa các lô."],
  ["03", "Giao tận kho khu vực miền Bắc", "Giao tới kho đại lý, bếp ăn theo lịch thống nhất."],
];
const ph = (t: string) => (isPlaceholder(t) ? " co-ph" : "");

function Cta({ cta, className }: { cta: Promo["cta"]; className: string }) {
  if (!cta.label) return null;
  if (cta.type === "link" && cta.href) return <Link className={`btn ${className}`} href={cta.href}>{cta.label}</Link>;
  return <PopupButton className={`btn ${className}`}>{cta.label}</PopupButton>;
}

function Featured({ p, status }: { p: Promo; status: PromoStatus }) {
  const [dot, live] = LIVE[status];
  const ended = status === "ended";
  const rows = [["Thời gian", promoDates(p)], ["Áp dụng", p.apply], ["Mức ưu đãi", p.offer]].filter(([, v]) => v);
  return (
    <section className="wrap co-km" aria-label={ended ? "Chương trình đã kết thúc" : "Chương trình đang diễn ra"}>
      <article className={`co-km-in${ended ? " co-km-ended" : ""}`}>
        <div className="co-km-pic"><picture>{p.imgD && <source media="(min-width: 1000px)" srcSet={p.imgD} />}<img src={p.img} alt={p.alt} /></picture>
          {p.sticker.some(Boolean) && <span className="co-km-sticker co-m" aria-hidden="true"><span>{p.sticker[0]}<b>{p.sticker[1]}</b>{p.sticker[2]}</span></span>}
          <span className="co-km-live co-m"><span className="dot" style={{ background: dot }} />{live}</span>
          {p.tag && <span className="co-km-badge co-d"><span className="dot" style={{ background: PROMO_COLORS[p.tone].dot, width: 8, height: 8 }} />{p.tag}</span>}</div>
        <div className="co-km-tx">
          <span className="co-km-now co-d" style={ended ? { color: "var(--muted)" } : undefined}><span className="dot" style={{ background: dot, width: 8, height: 8 }} />{live}</span>
          <h2 className="h2">{p.title}</h2>
          <p className={`lead${ph(p.text)}`}>{p.text}</p>
          {rows.length > 0 && <dl className="co-km-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={ph(v).trim() || undefined}>{v}</dd></div>)}</dl>}
          <span className="co-km-btns">{!ended && <Cta cta={p.cta.label ? p.cta : { type: "lead", label: "Đăng ký nhận ưu đãi", href: "" }} className="btn-yellow" />}
            {p.cta2.label && <Link className="btn btn-soft co-d-flex" href={p.cta2.href || "/san-pham"}>{p.cta2.label}</Link>}</span>
          {p.notice && !ended && <PopupButton kind="km" className="co-km-more"><Icon name="star" size={15} />Xem thông báo chương trình</PopupButton>}
        </div>
      </article>
    </section>
  );
}

function Card({ p, ended }: { p: Promo; ended: boolean }) {
  const c = PROMO_COLORS[p.tone];
  return (
    <article className={`co-promo${ended ? " co-promo-ended" : ""}`}><Pic m={p.img} d={p.imgD || p.img} alt={p.alt} className="co-promo-img" />
      <span className="co-promo-tx"><span className="co-promo-tag" style={{ color: c.color }}><span className="dot" style={{ background: c.dot }} />{p.tag}</span>{ended && <span className="co-promo-end">Đã kết thúc</span>}
        <h3>{p.title}</h3><p className={ph(p.text).trim() || undefined}>{p.text}</p>{p.cta.label && <span className="co-promo-cta"><Cta cta={p.cta} className="btn-soft" /></span>}</span></article>
  );
}

export default async function PromosPage() {
  const [promos, settings] = await Promise.all([publicPromos(), readSettings()]);
  const today = todayVN();
  const list = promos.map((p) => ({ p, status: promoStatus(p, today) }));
  const feat = list.find((x) => x.p.featured);
  const rest = list.filter((x) => x !== feat);
  const others = [...rest.filter((x) => x.status !== "ended"), ...rest.filter((x) => x.status === "ended")];
  const { hotline } = settings.contact;
  return (
    <>
      <section className="wrap co-head">
        <Crumb className="co-crumb" items={[["Trang chủ", "/"], ["Khuyến mãi và dịch vụ"]]} />
        <div className="co-head-grid co-head-lh"><h1 className="h-display co-h1">Khuyến mãi<br className="co-m-in" /> và dịch vụ</h1>
          <p className="lead co-head-p">Chương trình ưu đãi theo mùa vụ cho gia đình, đại lý và bếp ăn, kèm các dịch vụ cho khách lấy gạo số lượng lớn.</p></div>
      </section>

      {feat && <Featured {...feat} />}

      <section className="wrap sec co-other">
        <h2 className="h2">{feat ? "Chương trình khác" : "Chương trình khuyến mãi"}</h2>
        {others.length ? <div className="co-promos">{others.map(({ p, status }) => <Card key={p.id} p={p} ended={status === "ended"} />)}</div> : <p className="muted co-promo-none">Chưa có chương trình nào{feat && " khác"}. Theo dõi Zalo Lam Sơn để nhận tin ưu đãi mới.</p>}
      </section>

      <section className="co-svc"><div className="wrap co-svc-in">
        <div><h2 className="h2"><span className="co-m-in">Dịch vụ cho khách sỉ</span><span className="co-d-in">Dịch vụ cho khách lấy hàng sỉ</span></h2>
          <p className="lead co-d">Cho nhà phân phối, bếp ăn tập thể, trường học và khu công nghiệp.</p>
          <Pic m="/img/nha-may-xay-xat.webp" d="/img/sp-khang-dan.webp" alt="Xe tải chở gạo rời kho Lam Sơn" className="co-svc-img" /></div>
        <ol className="co-svc-list">{SERVICES.map(([n, t, d]) => <li key={n}><span className="n">{n}</span><span><b>{t}</b><span>{d}</span></span></li>)}</ol>
      </div></section>

      <section className="co-cta" aria-label="Báo giá sỉ"><div className="co-cta-in">
        <span><span className="eyebrow co-m-flex" style={{ color: "var(--yellow-on-green)" }}>Khách sỉ</span>
          <b className="h-display">Cần báo giá theo đơn riêng?</b>
          <span className="co-cta-p">Gửi loại gạo, số lượng và nơi giao, phòng kinh doanh gửi báo giá cho bạn.</span></span>
        <span className="co-cta-btns"><Link className="btn btn-yellow" href="/lien-he#bao-gia">Nhận báo giá sỉ</Link><a className="btn btn-ghost co-d-flex" href={telHref(hotline)}>{hotline}</a></span>
      </div></section>
    </>
  );
}

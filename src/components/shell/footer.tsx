import type { ReactNode } from "react";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import QuickQuote from "@/components/shell/quick-quote";
import { LINES, telHref, zaloHref } from "@/lib/catalog";
import type { Contact, Product } from "@/lib/types";

const FB = <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.3h-2.9C11 2.3 10.4 4.6 10.4 6v2.5H8.5V12h1.9v9.7H14V12h2.7l.4-3.5H14z" /></svg>;
const YT = <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z" /></svg>;

const COLS = [
  ["fo-kh", "Khách hàng", [["/truy-xuat", "Truy xuất nguồn gốc"], ["/dai-ly", "Hệ thống đại lý"], ["/khuyen-mai", "Khuyến mãi"], ["/lien-he", "Nhận báo giá sỉ"], ["/tim-kiem", "Tìm kiếm"]]],
  ["fo-ct", "Công ty", [["/gioi-thieu", "Về chúng tôi"], ["/tin-tuc", "Tin tức"], ["/lien-he", "Liên hệ"], ["/chinh-sach-bao-mat", "Chính sách bảo mật"]]],
] as const;

export default function Footer({ contact: C, products }: { contact: Contact; products: Product[] }) {
  const social: [string, string, ReactNode][] = [
    ["Zalo", zaloHref(C), <span key="z" className="fo-zalo">Zalo</span>],
    ["Facebook", C.facebook, FB],
    ["YouTube", C.youtube, YT],
  ];
  return (
    <footer className="ft" id="ft">
      <div className="fo-in">
        <div className="fo-cta">
          <span className="fo-cta-tx"><span className="fo-cta-ic"><Icon name="phone" size={20} /></span><span><b>Cần giá gạo sỉ cho cửa hàng hoặc bếp ăn?</b><span>Để lại số điện thoại, phòng kinh doanh gọi lại trong giờ hành chính.</span></span></span>
          <QuickQuote />
        </div>
        <div className="fo-grid">
          <div className="fo-brand">
            <Link className="fo-logo" href="/"><img src="/img/logo.png" alt="Logo Lam Sơn Thái Bình" /><span><b>Lam Sơn Thái Bình</b><small>{C.company}</small></span></Link>
            <p>Xay xát, đánh bóng và đóng gói gạo từ lúa đồng bằng Bắc Bộ tại Đông Hưng. Mỗi bao gạo có mã truy xuất tới lô sản xuất.</p>
            <span className="fo-social">{social.filter(([, h]) => h).map(([n, h, ic]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer" aria-label={n} title={n}>{ic}</a>)}</span>
          </div>
          <nav className="fo-col fo-prod" aria-label="Sản phẩm"><h3>Sản phẩm</h3>{products.map((p) => <Link key={p.slug} href={`/san-pham/${p.slug}`}><span className="dot" style={{ background: LINES[p.line].dot }} />{p.name}</Link>)}</nav>
          {COLS.map(([cls, t, links]) => <nav key={cls} className={`fo-col ${cls}`} aria-label={t}><h3>{t}</h3>{links.map(([h, l]) => <Link key={l} href={h}>{l}</Link>)}</nav>)}
          <div className="fo-col fo-contact"><h3>Liên hệ</h3>
            <span><Icon name="pin" size={17} /><span>{C.address}</span></span>
            <a className="fo-hot" href={telHref(C.hotline)}><Icon name="phone" size={17} /><span>{C.hotline}</span></a>
            <a href={`mailto:${C.email}`}><Icon name="mail" size={17} /><span>{C.email}</span></a>
            {C.hours && <span><Icon name="clock" size={17} /><span>{C.hours}</span></span>}
          </div>
        </div>
        <Link className="fo-trace" href="/truy-xuat">
          <img src="/img/canvas/qr-hat-gao.svg" alt="" loading="lazy" />
          <span><b>Mỗi bao gạo Lam Sơn có một mã QR riêng</b><span>Quét mã hoặc nhập mã lô để xem vùng trồng, ngày gặt, ngày đóng gói và phiếu kiểm nghiệm.</span></span>
          <span className="btn btn-yellow btn-sm">Tra mã truy xuất <Icon name="arrow" size={15} sw={2.2} /></span>
        </Link>
      </div>
      <div className="fo-bottom"><div className="fo-in"><span>© {new Date().getFullYear()} {C.company} · MST {C.tax}</span><span className="fo-legal"><Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link><Link href="/quan-tri" prefetch={false}>Quản trị</Link></span></div></div>
    </footer>
  );
}

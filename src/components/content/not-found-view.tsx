import Link from "next/link";
import Icon from "@/components/ui/icon";

const LINKS = [["Truy xuất nguồn gốc", "/truy-xuat"], ["Hệ thống đại lý", "/dai-ly"], ["Tin tức", "/tin-tuc"], ["Liên hệ", "/lien-he"]];

export default function NotFoundView() {
  return (
    <div className="ct-page"><section className="wrap ct-404">
      <div className="ct-404-tx">
        <div className="ct-404-num" aria-hidden="true">4<svg viewBox="0 0 30 46"><ellipse cx="15" cy="23" rx="12.5" ry="20.5" fill="#FFD000" stroke="#1C2A21" strokeWidth="1.6" /><path d="M11 12 q-3 11 1 22" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85" /></svg>4</div>
        <h1 className="h-display">Hạt gạo này lạc đường rồi</h1>
        <p className="lead">Trang bạn tìm không có hoặc đã đổi địa chỉ. Quay về trang chủ, hoặc xem các loại gạo của Lam Sơn.</p>
        <div className="ct-404-cta"><Link className="btn btn-green" href="/">Về trang chủ</Link><Link className="btn btn-soft" href="/san-pham">Xem sản phẩm</Link></div>
        <div className="ct-404-links">{LINKS.map(([t, h], i) => <Link key={h} className={i === 2 ? "d-only" : undefined} href={h}>{t}<Icon name="arrow" size={18} /></Link>)}</div>
      </div>
      <div className="ct-404-pic d-only"><div className="arch"><img src="/img/bong-lua-troi.jpg" alt="Bông lúa chín trên đồng" /></div><div className="coin"><img src="/img/hat-gao.jpg" alt="" /></div></div>
    </section></div>
  );
}

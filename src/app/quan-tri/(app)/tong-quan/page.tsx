import Link from "next/link";
import Ic from "@/components/admin/icon";
import { LEAD_SRC, leadWhat } from "@/components/admin/labels";
import { ago } from "@/components/admin/logic";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { dmy, SCAN_WARN, todayVN } from "@/lib/catalog";
import { readList, readSettings } from "@/lib/data";

export const metadata = adminTitle("Tổng quan");

export default async function Page() {
  await requireAdmin();
  const [leads, lots, dealers, slides, products, news, { popup }] = await Promise.all([
    readList("leads"), readList("lots"), readList("dealers"), readList("slides"), readList("products"), readList("news"), readSettings(),
  ]);
  const now = new Date();
  const today = todayVN(now);
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", hourCycle: "h23" }).format(now));
  const hi = h < 11 ? "Chào buổi sáng" : h < 14 ? "Chào buổi trưa" : h < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  const wd = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][new Date(`${today}T00:00:00Z`).getUTCDay()];

  const todo = leads.filter((l) => !l.handled).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const week = leads.filter((l) => now.getTime() - Date.parse(l.createdAt) < 7 * 864e5).length;
  const scans = lots.reduce((n, l) => n + l.scans, 0);
  const shown = dealers.filter((d) => !d.hidden).length;
  const alerts = lots.filter((l) => l.scans > SCAN_WARN).sort((a, b) => b.scans - a.scans);
  const soon = news.filter((n) => n.status === "pub" && n.date > today).sort((a, b) => a.date.localeCompare(b.date));
  const live = news.filter((n) => n.status === "pub" && n.date <= today).length;
  const slidesOn = slides.filter((s) => s.on).length;

  const kpis: [string, string | number, string, string, string][] = [
    ["Yêu cầu chưa gọi lại", todo.length, todo.length ? "Báo giá, đại lý, popup" : "Đã gọi hết", "lien-he", ""],
    ["Khách để lại thông tin", week, "7 ngày qua", "lien-he", ""],
    ["Tổng lượt quét mã", scans.toLocaleString("vi-VN"), `${lots.length} lô đang lưu hành`, "qr", ""],
    ["Đại lý đang hiển thị", `${shown}/${dealers.length}`, !dealers.length ? "Chưa có đại lý nào" : shown < dealers.length ? `${dealers.length - shown} đại lý đang ẩn` : "Tất cả đang hiện", "dai-ly", "ink"],
  ];
  const onWeb: [string, string, string, string][] = [
    ["Slide trang chủ", `${slidesOn} slide đang bật`, "slide", "var(--green)"],
    ["Popup", !popup.on ? "Đang tắt" : popup.mode === "lead" ? "Thu thông tin khách" : "Chương trình khuyến mãi", "popup", popup.on ? "var(--green)" : "var(--muted)"],
    ["Sản phẩm", `${products.filter((p) => !p.hidden && !p.offMenu).length} sản phẩm trên menu`, "san-pham", "var(--green)"],
    ["Tin tức", soon.length ? `${soon.length} bài hẹn giờ ${dmy(soon[0].date).slice(0, 5)}` : `${live} bài đang đăng`, "tin-tuc", soon.length ? "var(--cao-cap-dot)" : "var(--green)"],
  ];
  const quick: [string, string][] = [["Thêm sản phẩm", "san-pham/moi"], ["Tạo mã lô", "qr?moi=1"], ["Thêm đại lý", "dai-ly?moi=1"], ["Viết tin mới", "tin-tuc/moi"]];

  return (
    <>
      <div className="ad-head">
        <div className="ad-head-tx"><span className="ad-crumb">{wd}, {dmy(today)}</span><h1 className="ad-h1">{hi}</h1></div>
        <div className="ad-actions">
          <Link className="ad-btn" href="/quan-tri/qr?moi=1"><Ic n="qr" s={17} w={2} />Tạo mã lô</Link>
          <Link className="ad-btn green" href="/quan-tri/san-pham/moi"><Ic n="plus" s={17} w={2.2} />Thêm sản phẩm</Link>
        </div>
      </div>
      <div className="ad-kpis">
        {kpis.map(([l, v, n, href, cls]) => <Link key={l} className="ad-kpi" href={`/quan-tri/${href}`}><span>{l}</span><b className={cls}>{v}</b><small>{n}</small></Link>)}
      </div>
      <div className="ad-tq-grid">
        <section>
          <div className="ad-sec-head"><h2 className="ad-h2">Yêu cầu mới cần gọi lại</h2><Link className="ad-link" href="/quan-tri/lien-he">Xem tất cả</Link></div>
          <div className="ad-list">
            {todo.slice(0, 5).map((l) => (
              <Link key={l.id} className="ad-req" href={`/quan-tri/lien-he?id=${encodeURIComponent(l.id)}`}>
                <span className="ad-req-tx"><b>{l.name || l.phone}</b><span>{leadWhat(l)}</span></span>
                <span><span className="ad-pill"><i style={{ background: LEAD_SRC[l.kind].dot }} />{LEAD_SRC[l.kind].short}</span></span>
                <span className="ad-req-time">{ago(l.createdAt, today)}</span>
              </Link>
            ))}
            {!todo.length && <p className="ad-empty">{leads.length ? "Không còn ai chờ gọi lại." : "Chưa có yêu cầu nào. Khi khách gửi form trên web, yêu cầu hiện ở đây."}</p>}
          </div>
        </section>
        <section className="ad-tq-side">
          {alerts[0] && (
            <div className="ad-warn">
              <span className="ad-warn-t"><Ic n="warn" s={17} w={2} />Cảnh báo mã truy xuất</span>
              <span className="ad-warn-p">Mã {alerts[0].code} đã được quét {alerts[0].scans} lần{alerts.length > 1 ? `, và ${alerts.length - 1} mã khác cũng vượt ${SCAN_WARN} lần` : ""}. Có thể tem bị sao chép.</span>
              <Link className="ad-btn ink" href="/quan-tri/qr">Kiểm tra lô</Link>
            </div>
          )}
          <div>
            <h2 className="ad-h2">Làm nhanh</h2>
            <div className="ad-list">
              {quick.map(([t, href]) => <Link key={t} className="ad-quick" href={`/quan-tri/${href}`}><span className="ad-quick-i"><Ic n="plus" s={16} w={2.2} /></span><span>{t}</span><span className="ad-quick-a"><Ic n="arrow" s={17} w={2} /></span></Link>)}
            </div>
          </div>
        </section>
      </div>
      <section className="ad-live-sec">
        <h2 className="ad-h2">Trên website lúc này</h2>
        <div className="ad-live">{onWeb.map(([l, v, href, dot]) => <Link key={l} href={`/quan-tri/${href}`}><i style={{ background: dot }} /><span><span>{l}</span><b>{v}</b></span></Link>)}</div>
      </section>
    </>
  );
}

import type { ReactNode } from "react";
import { ChatIcon, NavIcon } from "@/components/company/bits";
import Faq from "@/components/company/faq";
import QuoteForm from "@/components/company/quote-form";
import JsonLd from "@/components/json-ld";
import { Crumb } from "@/components/products/bits";
import Icon from "@/components/ui/icon";
import { telHref, zaloHref } from "@/lib/catalog";
import { publicProducts, readSettings } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

export const generateMetadata = () => pageSeo("lien-he");

const FAQ: [string, string][] = [
  ["Mua số lượng nhỏ có được không?", "Được. Mua lẻ tại đại lý gần bạn, hoặc gọi phòng kinh doanh để được hướng dẫn."],
  ["Lam Sơn giao hàng tới đâu?", "Các tỉnh miền Bắc. Chi phí và lịch giao tuỳ theo số lượng và địa điểm."],
  ["Gạo chuyển đổi hữu cơ là gì?", "Gạo từ ruộng đang trong giai đoạn chuyển sang canh tác hữu cơ, chưa có chứng nhận hữu cơ chính thức."],
  ["Làm sao kiểm tra gạo chính hãng?", "Quét mã QR trên tem bao gạo hoặc nhập mã lô ở trang Truy xuất nguồn gốc."],
];
const CHECKS = ["Giá theo sản lượng và quy cách đóng bao", "Giao tận kho trong khu vực miền Bắc", "Nhận đóng bao theo thương hiệu riêng", "Mỗi lô hàng kèm mã truy xuất và phiếu kiểm nghiệm"];

export default async function ContactPage({ searchParams }: PageProps<"/lien-he">) {
  const { gao } = await searchParams;
  const [products, settings] = await Promise.all([publicProducts(), readSettings()]);
  const C = settings.contact;
  const first = products.find((p) => p.slug === gao) ?? products[0];
  const dir = C.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${C.company}, ${C.address}`)}`;
  const info: [string, ReactNode, string, ReactNode][] = [
    ["", <Icon key="i" name="pin" size={20} />, "Nhà máy", <b key="v" className="co-strong">{C.address.replace("Cụm công nghiệp", "CCN").replace(", tỉnh ", ", ")}</b>],
    ["g", <Icon key="i" name="phone" size={20} />, "Hotline", <a key="v" className="co-hot" href={telHref(C.hotline)}>{C.hotline}</a>],
    ["z", <ChatIcon key="i" />, "Zalo", <a key="v" className="co-strong co-zalo" href={zaloHref(C)} target="_blank" rel="noopener noreferrer">{/^https?:/.test(C.zalo) ? "Nhắn Zalo" : C.zalo || C.hotline}</a>],
    ["", <Icon key="i" name="mail" size={20} />, "Email", <a key="v" className="co-mail" href={`mailto:${C.email}`}>{C.email}</a>],
    ["", <Icon key="i" name="clock" size={20} />, "Giờ làm việc", <b key="v" className="co-strong">{C.hours}</b>],
  ];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <section className="wrap co-head">
        <Crumb className="co-crumb" items={[["Trang chủ", "/"], ["Liên hệ"]]} />
        <div className="co-head-grid co-head-lh"><h1 className="h-display co-h1">Liên hệ Lam Sơn</h1>
          <p className="lead co-head-p"><span className="co-m-in">Phòng kinh doanh trả lời trong giờ hành chính.</span><span className="co-d-in">Gọi hotline, nhắn Zalo hoặc gửi yêu cầu báo giá. Phòng kinh doanh làm việc thứ 2 đến thứ 7.</span></p></div>
        <div className="co-info">{info.map(([cls, ic, k, v]) => <div className="co-info-it" key={k}><span className={`co-info-ic ${cls}`}>{ic}</span><span className="co-info-tx"><span className="co-k">{k}</span>{v}</span></div>)}</div>
      </section>

      <section className="wrap co-m co-photomap" aria-label="Nhà máy">
        <div className="co-photomap-in"><img src="/img/vung-trong-nha-may.webp" alt="Nhà máy Lam Sơn nhìn từ trên cao" loading="lazy" />
          <span className="co-drop" aria-hidden="true" />
          <span className="co-photomap-tag"><Icon name="pin" size={14} />Nhà máy Đông Hưng</span>
          <a className="co-photomap-btn" href={dir} target="_blank" rel="noopener noreferrer">Chỉ đường<Icon name="arrow" size={14} /></a></div>
      </section>

      <section className="co-quote" id="bao-gia"><div className="wrap co-quote-in">
        <div className="co-quote-intro">
          <h2 className="h2">Nhận báo giá gạo sỉ</h2>
          <p className="lead">Cho biết bạn cần loại gạo nào và khoảng bao nhiêu mỗi tháng. Phòng kinh doanh gọi lại báo giá trong giờ hành chính.</p>
          <ul className="co-checks co-d">{CHECKS.map((t) => <li key={t}><span><Icon name="check" size={14} sw={2.6} /></span>{t}</li>)}</ul>
          <img className="co-quote-img co-d" src="/img/sp-bc.webp" alt="Đóng bao gạo tại nhà máy Lam Sơn" loading="lazy" />
        </div>
        <div className="co-card co-card-paper"><QuoteForm key={first?.slug} rices={products.map(({ slug, name, line }) => ({ slug, name, line }))} initial={first ? [first.slug] : []} hotline={C.hotline} /></div>
      </div></section>

      <section className="wrap co-faqsec">
        <div className="co-fmap co-d" aria-label="Vị trí nhà máy" role="region">
          <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="600" height="520" fill="#EEF2E4" /><g fill="#E4EBD3"><rect x="60" y="60" width="140" height="90" rx="10" /><rect x="390" y="70" width="150" height="100" rx="10" /><rect x="80" y="330" width="120" height="110" rx="10" /><rect x="400" y="330" width="140" height="120" rx="10" /></g>
            <path d="M-20 420 C 150 380, 260 470, 420 430 S 560 380, 640 400" fill="none" stroke="#D3E2DF" strokeWidth="20" strokeLinecap="round" />
            <path d="M-10 240 L 610 270" fill="none" stroke="#fff" strokeWidth="9" /><path d="M290 -10 L 320 530" fill="none" stroke="#fff" strokeWidth="6" />
            <path d="M120 -10 C 160 150, 220 300, 180 530" fill="none" stroke="#fff" strokeWidth="5" />
            <text x="420" y="236" fontFamily="var(--body)" fontSize="13" fill="#7A877E">Quốc lộ 10</text>
          </svg>
          <span className="co-drop co-drop-lg" aria-hidden="true" />
          <span className="co-map-tag">Bản đồ minh hoạ</span>
          <div className="co-mapcard"><span className="co-mapcard-tx"><b>Nhà máy Lam Sơn Thái Bình</b><span>{C.address}</span></span>
            <a className="btn btn-soft co-mapcard-btn co-dirbtn" href={dir} target="_blank" rel="noopener noreferrer"><NavIcon />Chỉ đường</a></div>
        </div>
        <div>
          <h2 className="h2 co-faq-h">Câu hỏi thường gặp</h2>
          <Faq items={FAQ} />
          <p className="co-faq-more">Chưa có câu trả lời bạn cần? Gọi <a href={telHref(C.hotline)}>{C.hotline}</a>.</p>
        </div>
      </section>
    </>
  );
}

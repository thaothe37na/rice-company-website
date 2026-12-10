import Link from "next/link";
import { Crumb } from "@/components/products/bits";
import { TIcon } from "@/components/trace/bits";
import Checks from "@/components/trace/checks";
import Journey, { type Step } from "@/components/trace/journey";
import { ScanCount } from "@/components/trace/scans";
import Icon from "@/components/ui/icon";
import { LINES, dmy, telHref, zaloHref } from "@/lib/catalog";
import type { Contact, Lot, Product } from "@/lib/types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plusYear = (iso: string) => iso.replace(/^\d{4}/, (y) => String(+y + 1));
const bc = (code: string): [string, string?][] => [["Trang chủ", "/"], ["Truy xuất", "/truy-xuat"], [code]];
/** Sản phẩm của lô có thể đang ẩn hoặc đã đổi; trang vẫn mở được để khách không tưởng là hàng giả. */
const info = (p: Product | undefined) => ({
  name: p?.name ?? "Gạo Lam Sơn",
  href: p && !p.hidden ? `/san-pham/${p.slug}` : "/san-pham",
  img: p?.images[0]?.src ?? "/img/hat-gao.jpg",
  alt: p?.images[0]?.alt ?? "Hạt gạo Lam Sơn",
  short: p?.short ?? "",
  L: p ? LINES[p.line] : null,
});

function steps(lot: Lot, p: Product | undefined): Step[] {
  const { name } = info(p);
  const cert = !!(lot.certNo || lot.certUrl);
  const kv = (rows: [string, string][]) => rows.filter(([, v]) => v);
  return [
    { side: "Giống lúa", sub: lot.season, img: "/img/lua-xanh.jpg", alt: "Ruộng lúa xanh", title: `Giống ${name.replace(/^gạo\s+/i, "")}`, text: `Gieo mạ và cấy trong ${lot.season ? lot.season.charAt(0).toLowerCase() + lot.season.slice(1).replace(/\s+\d{4}$/, "") : "vụ lúa"}, giống được chọn cho đồng đất Bắc Bộ.`, kv: kv([["Ngày gieo cấy", dmy(lot.sow)]]) },
    { side: lot.area || "Vùng trồng", sub: lot.place, img: "/img/dong-lua-xa.jpg", alt: `Cánh đồng ${lot.area}`, title: "Cánh đồng", text: p?.line === "cao-cap" ? "Canh tác chuyển đổi hữu cơ, không dùng thuốc diệt cỏ." : "Ruộng liên kết được hướng dẫn quy trình và theo dõi theo từng vụ.", kv: lot.ha ? [["Diện tích", `${lot.ha} ha`]] : [] },
    { side: "Thu hoạch", sub: dmy(lot.harvest), img: "/img/bong-lua-vang.jpg", alt: "Bông lúa chín vàng", title: "Gặt và sấy lúa", text: "Lúa gặt khi đủ độ chín, sấy về độ ẩm chuẩn rồi nhập kho nhà máy.", kv: [["Nhập kho", "Kho Xuân Động"]] },
    { side: "Nhà máy Đông Hưng", sub: "Xay xát, đóng gói", img: "/img/nha-may-xay-xat.webp", alt: "Dây chuyền xay xát trong nhà máy Đông Hưng", title: "Xay xát và đóng gói", text: "Tách màu, xay xát, đánh bóng, đóng bao và gắn tem truy xuất.", kv: kv([["Ngày xay xát", dmy(lot.mill)], ["Ngày đóng gói", dmy(lot.packed)]]) },
    { side: "Kiểm nghiệm", sub: cert ? "Kết quả: Đạt" : "Đang cập nhật", img: "/img/hat-gao.jpg", alt: "Cận cảnh hạt gạo của lô kiểm nghiệm", title: "Phiếu kiểm nghiệm lô", text: "Dư lượng thuốc BVTV, kim loại nặng, độ ẩm, vi nấm và độc tố vi nấm.", kv: kv([["Số phiếu", lot.certNo]]) },
  ];
}

const SealM = ({ code }: { code: string }) => (
  <svg className="tx-seal tx-seal-m" role="img" aria-label="Con dấu xác thực chính hãng" viewBox="0 0 200 200">
    <defs><path id="tx-seal-ring" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
    <circle className="s-bg" cx="100" cy="100" r="98" fill="rgba(255,255,255,0.10)" />
    <g className="s-ring"><text fill="#FFF03E" fontFamily="var(--head)" fontWeight="700" fontSize="15"><textPath href="#tx-seal-ring" textLength="470" lengthAdjust="spacing">{`Chính hãng · Lam Sơn Thái Bình · Mã lô ${code} ·`}</textPath></text></g>
    <circle className="s-dash" cx="100" cy="100" r="62" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeDasharray="2 6" />
    <circle className="s-wave" cx="100" cy="100" r="54" fill="none" stroke="#FFD000" strokeWidth="3" />
    <circle className="s-disc" cx="100" cy="100" r="54" fill="#FFD000" />
    <path className="s-chk" pathLength="1" d="M76 101 l16 16 l34 -36" fill="none" stroke="#1C2A21" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const SealD = () => (
  <svg className="tx-seal tx-seal-d" role="img" aria-label="Con dấu xác thực chính hãng" viewBox="0 0 200 200">
    <circle className="s-dash" cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="2 7" />
    <circle className="s-bg" cx="100" cy="100" r="74" fill="rgba(255,255,255,0.1)" />
    <circle className="s-wave" cx="100" cy="100" r="58" fill="none" stroke="#FFD000" strokeWidth="3" />
    <circle className="s-disc" cx="100" cy="100" r="58" fill="#FFD000" />
    <path className="s-chk" pathLength="1" d="M73 101 l18 18 l37 -39" fill="none" stroke="#1C2A21" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function ResultView({ lot, product, warn, qr }: { lot: Lot; product?: Product; warn: boolean; qr: string }) {
  const p = info(product);
  const cert = !!(lot.certNo || lot.certUrl);
  const result = cert ? "Đạt" : "Đang cập nhật";
  const exp = dmy(plusYear(lot.packed));
  const color = p.L?.color;
  const facts = [["Sản phẩm", p.name], ["Dòng", p.L?.group ?? ""], ["Quy cách", cap(lot.pack)], ["Ngày gặt", dmy(lot.harvest)], ["Hạn sử dụng", exp], ["Kiểm nghiệm", result]].filter(([, v]) => v);
  const f = (k: string, v: string, d: number) => <span style={{ ["--d" as string]: d }}>{k}<b>{v}</b></span>;
  return (
    <>
      <Crumb className="tx-bc tx-bc-m" items={bc(lot.code)} />
      {warn && <div className="wrap tx-wbar"><span><Icon name="alert" size={18} /></span><span><b>Mã này đã được quét <ScanCount /> lần.</b> Hãy kiểm tra kỹ bao gạo trước khi dùng.</span><Link className="link" href={`/truy-xuat/${lot.code}`}>Xem cảnh báo</Link></div>}
      <section className="tx-hero" aria-label="Kết quả xác thực">
        <img className="tx-hero-img" src="/img/dong-lua-xa.jpg" alt="" />
        <span className="tx-hero-shade" aria-hidden="true" /><span className="tx-hero-c" aria-hidden="true" />
        <div className="tx-hero-in">
          <Crumb className="tx-bc tx-bc-g" items={bc(lot.code)} />
          <div className="tx-hero-g">
            <div className="tx-seal-w"><SealM code={lot.code} /><SealD /></div>
            <div className="tx-hero-t">
              <span className="tx-ok" style={{ ["--d" as string]: 1 }}><span className="dot" />{warn ? "Mã có trong hệ thống, đã quét nhiều lần" : "Mã hợp lệ, sản phẩm chính hãng"}</span>
              <h1 className="h-display" style={{ ["--d" as string]: 2 }}>{p.name}, {lot.pack}</h1>
              <div className="tx-hero-f">{f("Mã lô", lot.code, 3)}{lot.area && f("Vùng trồng", lot.area, 4)}{f("Đóng gói", dmy(lot.packed), 5)}<span style={{ ["--d" as string]: 6 }}>Lượt quét<b><ScanCount /> lần</b></span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="tx-prod" aria-label="Sản phẩm">
        <div className="tx-prod-m">
          <Link className="tx-prod-a" href={p.href}><img src={p.img} alt={p.alt} /><span>{p.L && <span className="ln" style={{ color }}>{p.L.name}</span>}<b>{p.name}</b><span className="sh">{p.short}</span></span></Link>
          <div className="tx-kv4">{p.L && <span>Dòng<b style={{ color }}>{p.L.short}</b></span>}<span>Ngày gặt<b>{dmy(lot.harvest)}</b></span><span>Hạn dùng<b>{exp}</b></span><span>Kiểm nghiệm<b className={cert ? "ok" : undefined}>{cert && <Icon name="check" size={14} sw={3} />}{result}</b></span></div>
        </div>
        <div className="tx-prod-d">
          <Link className="ph" href={p.href}><img src={p.img} alt={p.alt} />{p.L && <span className="tx-line-tag" style={{ color }}><span className="dot" style={{ background: p.L.dot }} />{p.L.short}</span>}</Link>
          <div className="tx-kv6">{facts.map(([k, v]) => <span key={k}>{k}<b className={k === "Kiểm nghiệm" && cert ? "ok" : undefined}>{v}</b></span>)}</div>
          <div className="tx-prod-qr"><img src={qr} alt={`Mã QR lô ${lot.code}`} />{lot.code}</div>
        </div>
      </section>

      <Journey code={lot.code} steps={steps(lot, product)} />

      <section className="tx-docs">
        <div className="wrap">
          <h2 className="h2"><span className="m-only">Vùng trồng và giấy tờ</span><span className="d-only">Vùng trồng và giấy tờ của lô</span></h2>
          <div className="tx-docs-g">
            <div>
              <div className="ph tx-map"><img src="/img/dong-lua-xa.jpg" alt={`Cánh đồng vùng trồng ${lot.area}`} loading="lazy" />
                <span className="tx-pin"><span className="lb d-only">{lot.area}{lot.ha > 0 && ` · ${lot.ha} ha`}</span><span className="halo" aria-hidden="true" /><span className="pn" aria-hidden="true" /></span></div>
              <div className="tx-map-cap"><span><b>{lot.area}</b><span>{cap(lot.place)}</span></span><Link className="link d-only" href="/gioi-thieu#vung-trong">Về vùng trồng <Icon name="arrow" size={16} sw={2.2} /></Link></div>
            </div>
            <div className="tx-docs-r">
              <div className="tx-cert">
                <div className="tx-cert-h"><span className="ic"><TIcon name="docLines" size={22} sw={1.9} /></span><span><b>Phiếu kiểm nghiệm {lot.certNo && <span className="nw">{lot.certNo}</span>}</b><span className="muted">{lot.certUrl ? <>Bản PDF<span className="d-only">. Áp dụng cho toàn bộ lô {lot.code}.</span></> : "Bản PDF đang được cập nhật."}</span></span></div>
                {lot.certUrl && <div className="tx-cert-b"><a className="btn btn-green" href={lot.certUrl} target="_blank" rel="noopener noreferrer">Xem phiếu</a><a className="btn btn-soft" href={lot.certUrl} download><Icon name="download" size={16} sw={2.2} />Tải về</a></div>}
              </div>
              <div className="tx-mis"><span><b>Thông tin không khớp với bao gạo<span className="m-only"> của bạn</span>?</b><span className="muted"><span className="m-only">Ví dụ sai tên sản phẩm, sai quy cách, hoặc tem có dấu hiệu bị bóc.</span><span className="d-only">Sai tên, sai quy cách, hoặc tem bị bóc.</span></span></span><Link className="btn tx-mis-b" href="/lien-he">Báo cho Lam Sơn</Link></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function WarnView({ lot, product, contact }: { lot: Lot; product?: Product; contact: Contact }) {
  const p = info(product);
  return (
    <section className="wrap tx-warn">
      <Crumb className="tx-bc tx-bc-w" items={bc(lot.code)} />
      <div className="tx-warn-g">
        <div className="tx-warn-card">
          <span className="tx-warn-c" aria-hidden="true" />
          <span className="tx-warn-e"><span className="dot" />Mã có dấu hiệu bất thường</span>
          <h1 className="h-display">Mã này đã được quét <span><ScanCount /></span> lần</h1>
          <p>Mã {lot.code} thuộc lô {p.name} {lot.pack}, nhưng đã được quét nhiều hơn bình thường. Tem có thể đã bị sao chép.</p>
          <div className="tx-warn-p d-flex"><img src={p.img} alt={p.alt} /><span>{p.L && <span className="ln" style={{ color: p.L.color }}>{p.L.name}</span>}<b>{p.name}, {lot.pack}</b><span className="muted">Đóng gói {dmy(lot.packed)} · {lot.area}</span></span></div>
        </div>
        <div className="tx-warn-r">
          <b className="tx-warn-h">Kiểm tra bao gạo của bạn</b>
          <Checks items={[`Bao có đúng là ${p.name}, ${lot.pack}?`, "Tem có bị bóc, dán chồng hoặc in mờ?", "Đường may miệng bao có còn nguyên?"]} />
          <div className="tx-warn-b">
            <a className="btn btn-green" href={zaloHref(contact)} target="_blank" rel="noopener noreferrer">Gửi ảnh bao gạo cho Lam Sơn</a>
            <Link className="btn btn-soft" href={`/truy-xuat/${lot.code}?xem=1`}>Vẫn xem thông tin lô</Link>
          </div>
          <span className="tx-hot">Hotline <a href={telHref(contact.hotline)}>{contact.hotline}</a></span>
        </div>
      </div>
    </section>
  );
}

export function WrongCodeView({ code, samples, contact }: { code: string; samples: string[]; contact: Contact }) {
  return (
    <section className="wrap tx-nf">
      <Crumb className="tx-bc tx-bc-w" items={bc("Không tìm thấy")} />
      <div className="tx-nf-g">
        <div className="tx-nf-l">
          <div className="tx-nf-ic"><img src="/img/hat-gao.jpg" alt="" /><span><TIcon name="notFound" size={17} sw={2.4} /></span></div>
          <h1 className="h-display">Không tìm thấy mã <span className={`cd${code.length <= 14 ? " nw" : ""}`}>{code}</span></h1>
          <p className="lead">Nếu bạn nhập đúng mà vẫn không tra được, bao gạo có thể không phải hàng của Lam Sơn.</p>
          <div className="tx-nf-b">
            <Link className="btn btn-green" href={`/truy-xuat?ma=${encodeURIComponent(code)}`}>Nhập lại mã</Link>
            <a className="btn btn-soft" href={zaloHref(contact)} target="_blank" rel="noopener noreferrer">Gửi ảnh bao gạo qua Zalo</a>
          </div>
          <span className="tx-hot">Hoặc gọi <a href={telHref(contact.hotline)}>{contact.hotline}</a> trong giờ hành chính</span>
        </div>
        <div className="tx-nf-r">
          <div className="tx-nf-hint"><span className="qr"><img src="/img/canvas/qr.svg" alt="" /></span><span>Mã lô có dạng LS-năm-số lô, in ngay dưới tem QR<b>LS-2026-0142</b></span></div>
          {samples.length > 0 && <div className="tx-nf-try d-only-b"><span className="muted">Thử một mã mẫu</span><div className="chips">{samples.map((c) => <Link key={c} className="chip" href={`/truy-xuat/${c}`}>{c}</Link>)}</div></div>}
        </div>
      </div>
    </section>
  );
}

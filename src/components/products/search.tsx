"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import { LINES, normCode, plain, telHref } from "@/lib/catalog";
import type { LineId } from "@/lib/types";

export type SearchData = {
  products: { slug: string; name: string; line: LineId; short: string; packs: string; img: string }[];
  news: { slug: string; title: string; date: string; cat: string; img: string; text: string }[];
  dealers: { id: string; name: string; type: string; prov: string; addr: string; phone: string }[];
  hotline: string;
};
const HOT = ["ST25", "Đài thơm", "Gạo tẻ", "Bếp ăn", "Khang Dân", "Giá lúa", "Hưng Yên"];
const CHEV = <span className="sp-chev"><Icon name="chevRight" size={16} /></span>;
const MORE = [
  ["Hệ thống đại lý", "Đại lý và cửa hàng tại các tỉnh miền Bắc", "/dai-ly"],
  ["Tin lúa gạo", "Giá lúa gạo, mùa vụ, hoạt động công ty", "/tin-tuc"],
  ["Nhận báo giá sỉ", "Phòng kinh doanh gọi lại trong giờ hành chính", "/lien-he"],
  ["Khuyến mãi", "Chương trình ưu đãi tại đại lý", "/khuyen-mai"],
];

export default function Search({ data, initial }: { data: SearchData; initial: string }) {
  const [q, setQ] = useState(initial);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!initial) input.current?.focus({ preventScroll: true });
  }, [initial]);
  // giữ từ khoá trên đường dẫn để bấm Quay lại vẫn còn kết quả
  useEffect(() => {
    const t = setTimeout(() => {
      const url = q.trim() ? `/tim-kiem?q=${encodeURIComponent(q.trim())}` : "/tim-kiem";
      if (location.pathname + location.search !== url) window.history.replaceState(null, "", url);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const index = useMemo(
    () => ({
      p: data.products.map((x) => [x, plain(["gạo", x.name, x.slug, LINES[x.line].short, LINES[x.line].group, LINES[x.line].name, x.short, x.packs].join(" "))] as const),
      n: data.news.map((x) => [x, plain([x.title, x.cat, x.date, x.text].join(" "))] as const),
      d: data.dealers.map((x) => [x, plain([x.name, x.type, x.prov, x.addr, x.phone].join(" "))] as const),
    }),
    [data],
  );
  const words = plain(q).split(" ").filter(Boolean);
  const pick = <T,>(list: readonly (readonly [T, string])[]) => list.filter(([, h]) => words.every((w) => h.includes(w))).map(([x]) => x);
  const P = pick(index.p);
  const N = words.length ? pick(index.n) : data.news.slice(0, 3);
  const D = words.length ? pick(index.d) : [];
  const code = /^ls[- ]?\d{2,4}/i.test(q.trim()) ? normCode(q.replace(/\s+/g, "-")) : "";

  return (
    <div className="sp-s">
      <div className="sp-s-top"><div className="wrap">
        <h1 className="h-display sp-s-h1">Tìm kiếm</h1>
        <form className="sp-s-bar" role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }}>
          <label className="sp-s-field"><span className="ico"><Icon name="search" size={18} /></span><span className="sr">Tìm gạo, tin tức, đại lý</span>
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm gạo, tin tức, đại lý…" autoComplete="off" enterKeyHint="search" spellCheck={false} maxLength={80} />
            {q && <button type="button" className="sp-s-clear" aria-label="Xoá nội dung tìm" onClick={() => { setQ(""); input.current?.focus(); }}><Icon name="close" size={16} sw={2.4} /></button>}</label>
          <Link className="sp-s-cancel" href="/">Huỷ</Link>
        </form>
        <div className="sp-s-hot"><span className="lb">Tìm nhiều</span><div className="chips">{HOT.map((h) => <button key={h} type="button" className={`chip${plain(h) === plain(q) ? " on" : ""}`} onClick={() => setQ(h)}>{h}</button>)}</div></div>
      </div></div>
      <div className="wrap sp-s-body">
        <div className="sp-s-res" aria-live="polite">
          {code && <Link className="sp-s-code" href={`/truy-xuat/${encodeURIComponent(code)}`}><span className="ico"><Icon name="qr" size={19} sw={2.2} /></span><span className="tx"><b>Tra mã lô {code}</b><span>Xem vùng trồng, ngày gặt, phiếu kiểm nghiệm</span></span>{CHEV}</Link>}
          {P.length > 0 && (
            <section className="sp-s-sec"><div className="sp-s-h"><h2>Sản phẩm</h2><span>{words.length ? `${P.length} kết quả` : `${P.length} loại gạo`}</span></div>
              <div className="sp-s-plist">{P.map((p) => { const L = LINES[p.line]; return <Link className="sp-s-row" key={p.slug} href={`/san-pham/${p.slug}`}><img src={p.img} alt="" /><span className="tx"><span className="ln" style={{ color: L.color }}><span className="dot" style={{ background: L.dot }} />{L.short}</span><b>{p.name}</b><span className="mt">{p.packs}</span></span>{CHEV}</Link>; })}</div></section>
          )}
          {N.length > 0 && (
            <section className="sp-s-sec"><div className="sp-s-h"><h2>{words.length ? "Tin tức" : "Tin lúa gạo mới"}</h2><span>{words.length ? `${N.length} kết quả` : ""}</span></div>
              <div className="sp-s-nlist">{N.map((n) => <Link className="sp-s-row news" key={n.slug} href={`/tin-tuc/${n.slug}`}><img src={n.img} alt="" /><span className="tx"><span className="mt">{n.date} · {n.cat}</span><b>{n.title}</b></span>{CHEV}</Link>)}</div></section>
          )}
          {D.length > 0 && (
            <section className="sp-s-sec"><div className="sp-s-h"><h2>Đại lý</h2><span>{D.length} kết quả</span></div>
              <div>{D.map((d) => <div className="sp-s-dl" key={d.id}><Link className="tx" href={`/dai-ly?tinh=${encodeURIComponent(d.prov)}`}><span className="ln">{d.type} · {d.prov}</span><b>{d.name}</b><span className="mt">{d.addr}</span></Link>
                <a className="btn btn-line btn-sm" href={telHref(d.phone)} aria-label={`Gọi ${d.name}`}><span className="m-only">Gọi</span><span className="d-only">{d.phone}</span></a></div>)}</div></section>
          )}
          {words.length > 0 && !P.length && !N.length && !D.length && !code && (
            <div className="sp-s-empty"><span className="ico"><Icon name="search" size={24} /></span><b>Không thấy “{q.trim()}”</b>
              <span>Thử tên giống lúa khác, hoặc gọi <a href={telHref(data.hotline)}>{data.hotline}</a> để hỏi loại gạo bạn cần.</span></div>
          )}
        </div>
        <aside className="sp-s-side" aria-label="Lối tắt">
          <Link className="sp-s-tr" href="/truy-xuat"><span className="ico"><Icon name="qr" size={19} sw={2.2} /></span><span className="tx"><b>Tra mã lô gạo</b><span>Có mã LS-… trên bao? Tra ở đây.</span></span>{CHEV}</Link>
          <div className="sp-s-more"><span className="lb">Trang khác</span>{MORE.map(([t, s, h]) => <Link className="sp-s-link" key={h} href={h}><span className="tx"><b>{t}</b><span>{s}</span></span>{CHEV}</Link>)}</div>
        </aside>
      </div>
    </div>
  );
}

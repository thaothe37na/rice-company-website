"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import { LINES, LINE_LIST, bareName, packsText } from "@/lib/catalog";
import type { LineId, Product } from "@/lib/types";

const KEYS = ["Dẻo", "Thơm", "Nở"];
export type ShelfItem = Pick<Product, "slug" | "name" | "line" | "short" | "packs" | "taste"> & { img: string; alt: string };

export default function Shelf({ items }: { items: ShelfItem[] }) {
  const [line, setLine] = useState<LineId | "all">("all");
  const tabs = [["all", "Tất cả"] as const, ...LINE_LIST.map((L) => [L.id, L.short] as const)];
  return (
    <>
      <div className="hb-head"><div><h2 className="h2" id="hb-shelf-h">Chọn gạo cho bữa cơm nhà bạn</h2><p className="lead">Ba dòng gạo cho ba cách dùng: cơm nhà, bếp ăn tập thể và gạo làm hàng.</p></div>
        <div className="tabs" role="tablist" aria-label="Dòng gạo">{tabs.map(([id, t]) => <button key={id} className={`tab${id === line ? " on" : ""}`} type="button" role="tab" aria-selected={id === line} onClick={() => setLine(id)}>{t}</button>)}</div></div>
      <div className="hb-shelf">
        {items.filter((p) => line === "all" || p.line === line).map((p) => {
          const L = LINES[p.line];
          const b = bareName(p);
          return (
            <Link key={p.slug} className="hb-label" href={`/san-pham/${p.slug}`} style={{ "--lc": L.color, "--ld": L.dot } as CSSProperties}>
              <span className="hb-label-top"><span className="ln"><span className="dot" style={{ background: L.dot }} />{L.short}</span><span className="qr" title="Có mã truy xuất"><Icon name="qr" size={15} sw={2.2} /></span></span>
              <span className="hb-label-pic"><img src={p.img} alt={p.alt} loading="lazy" /></span>
              <b className="hb-label-nm"><small>Gạo</small>{b[0].toLocaleUpperCase("vi") + b.slice(1)}</b>
              <span className="hb-label-sh">{p.short}</span>
              <span className="hb-label-meters">{KEYS.map((k, i) => <span className="hb-m" key={k} role="img" aria-label={`${k} ${p.taste[i]} trên 5`}><span>{k}</span><i>{[1, 2, 3, 4, 5].map((n) => <b key={n} className={n <= p.taste[i] ? "on" : ""} />)}</i></span>)}</span>
              <span className="hb-label-pk">{packsText(p.packs)}<span className="go"><Icon name="arrow" size={16} sw={2.2} /></span></span>
            </Link>
          );
        })}
        {line === "all" && <div className="hb-label hb-label-cta"><b>Cần gạo theo đơn riêng?</b><span>Đóng bao theo thương hiệu, số lượng lớn, giao tận kho trong khu vực miền Bắc.</span><Link className="btn btn-green" href="/lien-he">Nhận báo giá sỉ</Link></div>}
      </div>
    </>
  );
}

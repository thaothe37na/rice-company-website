"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/components/admin/api";
import { useRowDrag, useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { moveItem } from "@/components/admin/logic";
import { GripBtn, Head, Lbl, Sw, Tabs } from "@/components/admin/ui";
import { LINES, packsText } from "@/lib/catalog";
import type { LineId, Product } from "@/lib/types";

type Tab = "all" | LineId;

export default function Products({ initial, lastLot }: { initial: Product[]; lastLot: Record<string, string> }) {
  const [list, setList] = useSynced(initial);
  const [tab, setTab] = useState<Tab>("all");
  const { busy, run, toast } = useSave();
  const count = (id: Tab) => list.filter((p) => id === "all" || p.line === id).length;
  const rows = list.map((p, i) => ({ p, i })).filter(({ p }) => tab === "all" || p.line === tab);

  /** Đổi ngay trên màn hình, server từ chối thì trả lại như cũ. */
  const patch = (next: Product[], body: object, msg: string) => {
    if (busy) return;
    const was = list;
    setList(next);
    void run(async () => {
      await api("PATCH", "products", body);
      toast(msg);
    }, () => setList(was));
  };
  const move = (from: number, to: number) => {
    const next = moveItem(list, from, to);
    if (next !== list) patch(next, { order: next.map((p) => p.slug) }, "Đã đổi thứ tự sản phẩm");
  };
  /** Đổi chỗ với hàng kề bên trong tab đang xem. */
  const step = (n: number, d: 1 | -1) => rows[n + d] && move(rows[n].i, rows[n + d].i);
  const toggle = (p: Product, key: "offMenu" | "hidden", msg: string) =>
    patch(list.map((x) => (x.slug === p.slug ? { ...x, [key]: !p[key] } : x)), { slug: p.slug, [key]: !p[key] }, msg);
  const drag = useRowDrag(move);

  return (
    <>
      <Head
        crumb="Sản phẩm" title="Sản phẩm gạo" lead="Sản phẩm bật “Trên menu chính” sẽ hiện ở thanh menu sản phẩm đầu trang, theo thứ tự trong bảng. Kéo để đổi thứ tự."
        actions={<Link className="ad-btn green" href="/quan-tri/san-pham/moi"><Ic n="plus" s={17} w={2.2} />Thêm sản phẩm</Link>}
      />
      <Tabs<Tab> label="Dòng gạo" cur={tab} onPick={setTab} items={[["all", "Tất cả", count("all")], ["cao-cap", "Cao cấp", count("cao-cap")], ["bep-an", "Bếp ăn", count("bep-an")], ["lam-hang", "Làm hàng", count("lam-hang")]]} />
      <div className="ad-table ad-t-prod">
        <div className="ad-thead"><span /><span>Sản phẩm</span><span>Quy cách</span><span>Mã lô gần nhất</span><span>Trên menu chính</span><span>Hiển thị</span><span className="r">Thao tác</span></div>
        {rows.map(({ p, i }, n) => {
          const L = LINES[p.line];
          return (
            <div key={p.slug} className={`ad-row${drag.cls(i)}`} {...drag.row(i)}>
              <GripBtn name={p.name} onStep={(d) => step(n, d)} />
              <span className="ad-prod">
                <img src={p.images[0]?.src} alt={p.images[0]?.alt ?? ""} />
                <span><b>{p.name}</b><span className="ad-line" style={{ color: L.color }}><i style={{ background: L.dot }} />{L.name}</span></span>
              </span>
              <span className="ad-kv muted"><Lbl>Quy cách</Lbl>{packsText(p.packs) || "Chưa chọn"}</span>
              <span className="ad-kv num"><Lbl>Mã lô gần nhất</Lbl>{lastLot[p.slug] ?? "Chưa có"}</span>
              <span className="ad-kv"><Lbl>Trên menu chính</Lbl><Sw on={!p.offMenu} label={`Bật tắt trên menu chính, ${p.name}`} onClick={() => toggle(p, "offMenu", `${p.name} ${p.offMenu ? "đã có trên" : "đã bỏ khỏi"} menu chính`)} /></span>
              <span className="ad-kv"><Lbl>Hiển thị</Lbl><Sw on={!p.hidden} label={`Bật tắt hiển thị, ${p.name}`} onClick={() => toggle(p, "hidden", `${p.name} ${p.hidden ? "đang hiện trên website" : "đang ẩn khỏi website"}`)} /></span>
              <span className="ad-kv ad-touch">
                <Lbl>Thứ tự</Lbl>
                <span className="ad-order">
                  <button type="button" aria-label={`Đưa ${p.name} lên`} disabled={n === 0} onClick={() => step(n, -1)}><Ic n="up" s={16} w={2.2} /></button>
                  <button type="button" aria-label={`Đưa ${p.name} xuống`} disabled={n === rows.length - 1} onClick={() => step(n, 1)}><Ic n="down" s={16} w={2.2} /></button>
                </span>
              </span>
              <span className="ad-act"><Link className="ad-tbtn" href={`/quan-tri/san-pham/${p.slug}`}>Sửa</Link></span>
            </div>
          );
        })}
        {!rows.length && <p className="ad-empty">{list.length ? "Chưa có sản phẩm nào ở dòng này." : "Chưa có sản phẩm nào. Bấm Thêm sản phẩm để bắt đầu."}</p>}
      </div>
    </>
  );
}

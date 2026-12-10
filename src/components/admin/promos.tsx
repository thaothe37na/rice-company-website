"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/components/admin/api";
import { useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { PROMO_ST } from "@/components/admin/labels";
import { Ask, Head, Lbl, Sw, Tabs } from "@/components/admin/ui";
import { PROMO_COLORS, promoDates, promoStatus, type PromoStatus } from "@/lib/catalog";
import type { Promo } from "@/lib/types";

type Tab = PromoStatus | "all";
export default function Promos({ initial, today }: { initial: Promo[]; today: string }) {
  const [list, setList] = useSynced(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [asking, setAsking] = useState("");
  const { busy, run, toast } = useSave();
  const is = (p: Promo, t: Tab) => t === "all" || promoStatus(p, today) === t;
  const rows = list.filter((p) => is(p, tab));
  const patch = (p: Promo, body: object, msg: string) =>
    run(async () => {
      setList((await api<{ list: Promo[] }>("PATCH", "promos", { id: p.id, ...body })).list);
      toast(msg);
    });
  const remove = (p: Promo) =>
    run(async () => {
      setList((await api<{ list: Promo[] }>("DELETE", "promos", { id: p.id })).list);
      setAsking("");
      toast(`Đã xoá ${p.title}`);
    });
  return (
    <>
      <Head crumb="Khuyến mãi" title="Khuyến mãi" lead="Chương trình nổi bật hiện lớn đầu trang Khuyến mãi, các chương trình khác xếp bên dưới. Tắt công tắc để ẩn mà không cần xoá."
        actions={<><a className="ad-btn" href="/khuyen-mai" target="_blank"><Ic n="ext" s={16} w={2} />Xem trang</a><Link className="ad-btn green" href="/quan-tri/khuyen-mai/moi"><Ic n="plus" s={17} w={2.2} />Thêm chương trình</Link></>} />
      <Tabs<Tab> label="Trạng thái chương trình" cur={tab} onPick={setTab} items={([["now", "Đang diễn ra"], ["soon", "Sắp tới"], ["ended", "Đã kết thúc"], ["all", "Tất cả"]] as [Tab, string][]).map(([id, t]) => [id, t, list.filter((p) => is(p, id)).length])} />
      <div className="ad-table ad-t-km">
        <div className="ad-thead"><span>Chương trình</span><span>Thời gian</span><span>Trạng thái</span><span>Nổi bật</span><span>Hiển thị</span><span className="r">Thao tác</span></div>
        {rows.map((p) => {
          const [stt, cls] = PROMO_ST[promoStatus(p, today)];
          const c = PROMO_COLORS[p.tone];
          const ask = asking === p.id;
          return (
            <div key={p.id} className={`ad-row${p.hidden ? " off" : ""}${ask ? " asking" : ""}`}>
              <span className="ad-km"><img src={p.img} alt={p.alt} /><span><span className="ad-line" style={{ color: c.color }}><i style={{ background: c.dot }} />{p.tag}</span><b>{p.title}</b></span></span>
              <span className="ad-kv num"><Lbl>Thời gian</Lbl>{promoDates(p) || "Chưa đặt"}</span>
              <span className="ad-kv"><Lbl>Trạng thái</Lbl><span className={`ad-status ${cls}`}><i />{stt}</span></span>
              {!ask && <>
                <span className="ad-kv"><Lbl>Nổi bật</Lbl>{p.featured ? <span className="ad-feat"><Ic n="star" s={14} w={2.2} />Đang nổi bật</span> : <button type="button" className="ad-tbtn" disabled={busy} onClick={() => patch(p, { featured: true }, `${p.title} đang nổi bật`)}>Đặt nổi bật</button>}</span>
                <span className="ad-kv"><Lbl>Hiển thị</Lbl><Sw on={!p.hidden} disabled={busy} label={`Bật tắt hiển thị, ${p.title}`} onClick={() => patch(p, { hidden: !p.hidden }, p.hidden ? "Chương trình đang hiện" : "Đã ẩn chương trình")} /></span>
              </>}
              <span className="ad-act">{ask
                ? <Ask text="Xoá chương trình?" label={`Xác nhận xoá ${p.title}`} busy={busy} onYes={() => remove(p)} onNo={() => setAsking("")} />
                : <><Link className="ad-tbtn" href={`/quan-tri/khuyen-mai/${p.id}`}>Sửa</Link><button type="button" className="ad-tbtn red" onClick={() => setAsking(p.id)}>Xoá</button></>}</span>
            </div>
          );
        })}
        {!rows.length && <p className="ad-empty">{list.length ? "Không có chương trình nào ở mục này." : "Chưa có chương trình nào. Bấm Thêm chương trình để bắt đầu."}</p>}
      </div>
    </>
  );
}

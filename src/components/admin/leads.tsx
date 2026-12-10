"use client";

import { useRef, useState } from "react";
import { api } from "@/components/admin/api";
import { useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { LEAD_SRC, leadWhat } from "@/components/admin/labels";
import { ago, fullTime, phoneText, toCsv } from "@/components/admin/logic";
import { DelBtn, Head, Tabs } from "@/components/admin/ui";
import { digits, plain, telHref } from "@/lib/catalog";
import type { Lead } from "@/lib/types";

type Tab = "todo" | "done" | "all";
const PAGE = 30;
/** 0904… hoặc +84904… -> link Zalo */
const zalo = (p: string) => `https://zalo.me/${digits(p).replace(/^84/, "0")}`;

export default function Leads({ initial, today, pick }: { initial: Lead[]; today: string; pick: string }) {
  const [list, setList] = useSynced(initial);
  const [tab, setTab] = useState<Tab>(pick ? "all" : "todo");
  const [sel, setSel] = useState(pick);
  const [q, setQ] = useState("");
  const [max, setMax] = useState(PAGE);
  const card = useRef<HTMLDivElement>(null);
  const { busy, run, toast } = useSave();
  const key = plain(q);
  const num = digits(q);
  const is = (l: Lead, t: Tab) => t === "all" || l.handled === (t === "done");
  // khách đang mở vẫn ở trong danh sách sau khi đánh dấu, để kịp bấm lại nếu nhầm
  const rows = list.filter((l) => (is(l, tab) || l.id === sel) && (!key || plain([l.name, l.place, l.rice, l.note].join(" ")).includes(key) || (num.length > 2 && digits(l.phone).includes(num))));
  const c = rows.find((l) => l.id === sel) ?? rows[0];

  const open = (id: string) => {
    setSel(id);
    if (matchMedia("(max-width: 999px)").matches) requestAnimationFrame(() => { card.current?.scrollIntoView({ behavior: "smooth", block: "start" }); card.current?.focus({ preventScroll: true }); });
  };
  const mark = (l: Lead) => {
    setSel(l.id);
    void run(async () => {
      setList((await api<{ list: Lead[] }>("PATCH", "leads", { id: l.id, handled: !l.handled })).list);
      toast(l.handled ? "Đã chuyển về Chưa gọi" : `Đã đánh dấu gọi ${l.name || l.phone}`);
    });
  };
  const remove = (l: Lead) =>
    run(async () => {
      setList((await api<{ list: Lead[] }>("DELETE", "leads", { id: l.id })).list);
      setSel("");
      toast("Đã xoá thông tin khách");
    });
  const exportCsv = () => {
    const csv = toCsv([
      ["Thời gian", "Nguồn", "Họ tên", "Số điện thoại", "Loại khách", "Gạo quan tâm", "Sản lượng", "Khu vực", "Ghi chú", "Trạng thái"],
      ...list.map((l) => [fullTime(l.createdAt), LEAD_SRC[l.kind].name, l.name, phoneText(l.phone), l.type, l.rice, l.qty, l.place, l.note, l.handled ? "Đã gọi" : "Chưa gọi"]),
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `khach-lam-son-${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };
  return (
    <>
      <Head crumb="Liên hệ và báo giá" title="Yêu cầu từ khách" lead="Gom chung form báo giá, đăng ký đại lý, popup và nhờ gọi lại."
        actions={<button type="button" className="ad-btn" onClick={exportCsv} disabled={!list.length}><Ic n="dl" s={17} w={2} />Xuất Excel</button>} />
      <Tabs<Tab> label="Trạng thái" cur={tab} onPick={(t) => { setTab(t); setSel(""); }} items={[["todo", "Chưa gọi", list.filter((l) => !l.handled).length], ["done", "Đã gọi", list.filter((l) => l.handled).length], ["all", "Tất cả", list.length]]} />
      {list.length > 8 && <div className="ad-tools"><label className="ad-search"><Ic n="search" s={17} w={2} /><span className="sr">Tìm khách</span><input type="search" value={q} placeholder="Tìm tên, số điện thoại, ghi chú" onChange={(e) => setQ(e.target.value)} /></label></div>}
      {c ? (
        <div className="ad-lh">
          <div>
            <div className="ad-lh-list">
              {rows.slice(0, max).map((l) => (
                <button key={l.id} type="button" className="ad-lh-it" aria-pressed={l.id === c.id} onClick={() => open(l.id)}>
                  <span className="ad-lh-tx"><b><i className={l.handled ? "done" : ""} />{l.name || l.phone}</b><span>{LEAD_SRC[l.kind].name} · {leadWhat(l)}</span></span>
                  <span className="ad-lh-r"><span>{ago(l.createdAt, today)}</span><span className={`ad-st ${l.handled ? "done" : ""}`}>{l.handled ? "Đã gọi" : "Chưa gọi"}</span></span>
                </button>
              ))}
            </div>
            {rows.length > max && <button type="button" className="ad-btn ad-morebtn" onClick={() => setMax(max + PAGE)}>Xem thêm {Math.min(PAGE, rows.length - max)} khách</button>}
          </div>
          <div className="ad-lh-card" ref={card} tabIndex={-1}>
            <span className="ad-lh-src">{LEAD_SRC[c.kind].name}</span>
            <h2>{c.name || "Khách chưa ghi tên"}</h2>
            <span className="ad-hint">Gửi lúc {fullTime(c.createdAt)} · {c.handled ? "đã gọi lại" : "chưa gọi lại"}</span>
            <dl className="ad-dl">
              {([["Số điện thoại", <a key="p" href={telHref(c.phone)}>{c.phone}</a>], ["Loại khách", c.type], ["Gạo quan tâm", c.rice], ["Sản lượng", c.qty], ["Khu vực", c.place]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="b">{v}</dd></div>)}
              {c.note && <div><dt>Ghi chú</dt><dd>{c.note}</dd></div>}
            </dl>
            <div className="ad-lh-btns">
              <button type="button" className={`ad-btn${c.handled ? "" : " green"}`} aria-pressed={c.handled} disabled={busy} onClick={() => mark(c)}>{c.handled ? "Chuyển về Chưa gọi" : <><Ic n="check" s={17} w={2.4} />Đánh dấu đã gọi</>}</button>
              <a className="ad-btn zalo" href={zalo(c.phone)} target="_blank" rel="noopener noreferrer">Nhắn Zalo</a>
            </div>
            <div className="ad-lh-del"><DelBtn key={c.id} ask="Xoá hẳn thông tin khách này?" label="Xác nhận xoá" busy={busy} onYes={() => remove(c)}>Xoá thông tin khách</DelBtn></div>
          </div>
        </div>
      ) : <p className="ad-empty">{!list.length ? "Chưa có yêu cầu nào. Khi khách gửi form trên web, yêu cầu hiện ở đây." : q ? "Không tìm thấy khách nào khớp." : tab === "todo" ? "Không còn ai chờ gọi lại." : "Chưa có khách nào ở mục này."}</p>}
    </>
  );
}

"use client";

import Link from "next/link";
import { api } from "@/components/admin/api";
import { useLeaveGuard, useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { ago } from "@/components/admin/logic";
import { Field, Head, Lbl, Pick, Seg, SwRow } from "@/components/admin/ui";
import { useForm } from "@/components/admin/use-form";
import { parsePopup } from "@/components/admin/validate";
import type { Lead, Popup } from "@/lib/types";

export type FeaturedPromo = { title: string; text: string; img: string; tag: string; dates: string } | null;

function Leads({ initial, today }: { initial: Lead[]; today: string }) {
  const [list, setList] = useSynced(initial);
  const { busy, run } = useSave();
  const mark = (l: Lead) =>
    run(async () => {
      await api("PATCH", "leads", { id: l.id, handled: !l.handled });
      setList(list.map((x) => (x.id === l.id ? { ...x, handled: !l.handled } : x)));
    });
  return (
    <section className="ad-pp-leads">
      <div className="ad-sec-head"><h2 className="ad-h2">Khách để lại thông tin</h2><Link className="ad-link" href="/quan-tri/lien-he">Xem tất cả</Link></div>
      <div className="ad-table ad-t-lead">
        {list.map((l) => (
          <div className="ad-row" key={l.id}>
            <span className="ad-name"><b>{l.name || "Khách chưa ghi tên"}</b><span>{l.type}</span></span>
            <span className="ad-kv num nowrap"><Lbl>Số điện thoại</Lbl>{l.phone}</span>
            <span className="ad-kv muted sm"><Lbl>Thời gian</Lbl>{ago(l.createdAt, today)}</span>
            <span className="ad-act wide"><button type="button" className={`ad-mark${l.handled ? " on" : ""}`} aria-pressed={l.handled} disabled={busy} onClick={() => mark(l)}>{l.handled ? <><Ic n="check" s={15} w={2.6} />Đã gọi</> : "Đánh dấu đã gọi"}</button></span>
          </div>
        ))}
        {!list.length && <p className="ad-empty">Chưa có khách nào để lại thông tin qua popup.</p>}
      </div>
    </section>
  );
}

export default function PopupAdmin({ popup, promo, leads, today }: { popup: Popup; promo: FeaturedPromo; leads: Lead[]; today: string }) {
  const { f, set, errs, submit, dirty, busy, toast } = useForm<Popup>(popup, ".ad-pp");
  useLeaveGuard(dirty);
  const km = f.mode === "promo" && promo;
  const save = () => submit(parsePopup(f), async (value) => {
    await api("PUT", "settings", { section: "popup", item: value });
    toast(value.on ? "Đã lưu popup" : "Đã lưu, popup đang tắt");
  });
  return (
    <div className="ad-pp">
      <form className="ad-pp-set" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Head crumb="Popup" title="Popup khi vào web" lead="Không hiện trên trang truy xuất nguồn gốc." actions={<button type="submit" className="ad-btn green" disabled={busy || !dirty}>{busy ? "Đang lưu…" : "Lưu popup"}</button>} />
        <section className="ad-pp-form">
          <SwRow title="Tự hiện khi khách vào web" note="Tắt thì popup chỉ mở khi khách bấm nút nhận ưu đãi" on={f.on} onClick={() => set({ on: !f.on })} />
          <div className="ad-field"><span>Mục đích của popup</span>
            <Seg label="Mục đích của popup" cur={f.mode} onPick={(mode) => set({ mode })} items={[["lead", "Thu thông tin khách"], ["promo", "Chương trình khuyến mãi"]]} /></div>
          {f.mode === "promo" && <p className="ad-hint">{promo ? <>Popup lấy tên, mô tả và ảnh của chương trình nổi bật “{promo.title}”. <Link className="ad-link" href="/quan-tri/khuyen-mai">Đổi chương trình</Link></> : <>Chưa có chương trình nổi bật nào đang hiện nên web vẫn dùng form thu thông tin. <Link className="ad-link" href="/quan-tri/khuyen-mai">Chọn chương trình</Link></>}</p>}
          <Field label={f.mode === "promo" ? "Tiêu đề form nhận ưu đãi" : "Tiêu đề"} value={f.title} maxLength={100} err={errs.title} onChange={(e) => set({ title: e.target.value })} />
          <Field label={f.mode === "promo" ? "Mô tả form nhận ưu đãi" : "Mô tả"} value={f.desc} maxLength={240} err={errs.desc} onChange={(e) => set({ desc: e.target.value })} />
          <div className="ad-grid3">
            <Field label="Chữ trên nút" value={f.cta} maxLength={30} err={errs.cta} onChange={(e) => set({ cta: e.target.value })} />
            <Pick label="Hiện sau" value={f.delay} options={[["scroll", "Khi cuộn nửa trang"], ["2500", "2,5 giây"], ["5000", "5 giây"]] as const} onChange={(e) => set({ delay: e.target.value as Popup["delay"] })} />
            <Pick label="Tần suất" value={f.freq} options={[["session", "Mỗi phiên một lần"], ["day", "Mỗi ngày một lần"]] as const} onChange={(e) => set({ freq: e.target.value as Popup["freq"] })} />
          </div>
          {f.delay === "scroll" && <p className="ad-hint">Khi cuộn nửa trang, web trượt ra một thẻ nhỏ ở góc, khách bấm mới mở popup nên không che màn hình.</p>}
        </section>
      </form>
      <div className="ad-pp-prev">
        <span className="ad-pp-prev-h">Xem trước<span>Điện thoại</span></span>
        <div className="ad-pp-card">
          <div className="ad-pp-pic"><img src={promo?.img || "/img/hero-dong-vang-2.jpg"} alt="" /><span className="ad-pp-x"><Ic n="close" s={14} w={2.4} /></span></div>
          <div className="ad-pp-body">
            <b>{km ? promo.title : f.title}</b>
            <span>{km ? promo.text : f.desc}</span>
            {!km && <><span className="ad-pp-fake">Họ tên</span><span className="ad-pp-fake">Số điện thoại (Zalo)</span></>}
            <span className={`ad-pp-cta ${km ? "yellow" : "green"}`}>{f.cta}</span>
          </div>
        </div>
        <a className="ad-tbtn ad-pp-real" href="/?xem-popup=1" target="_blank"><Ic n="ext" s={16} w={2} />Xem bản đã lưu trên website</a>
      </div>
      <Leads initial={leads} today={today} />
    </div>
  );
}

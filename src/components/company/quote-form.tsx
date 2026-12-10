"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Err, ErrIcon } from "@/components/company/bits";
import { useLead } from "@/components/forms/use-lead";
import Icon from "@/components/ui/icon";
import { LINES, chipName, telHref, validPhone } from "@/lib/catalog";
import type { LineId } from "@/lib/types";

const WHO = ["Nhà phân phối, đại lý", "Bếp ăn, trường học", "Nhà hàng", "Gia đình"];
const VOLS = ["Dưới 500kg", "500kg đến 2 tấn", "Trên 2 tấn"];
const BLANK = { name: "", phone: "", who: WHO[0], vol: VOLS[0], note: "" };

export default function QuoteForm({ rices, initial, hotline }: { rices: { slug: string; name: string; line: LineId }[]; initial: string[]; hotline: string }) {
  const { busy, send, checkConsent, consentBox } = useLead("quote");
  const [v, setV] = useState(BLANK);
  const [picked, setPicked] = useState(initial);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const bad = { name: v.name.trim().length < 2, phone: !validPhone(v.phone), rice: !picked.length };
  const count = Object.values(bad).filter(Boolean).length;
  const show = (k: keyof typeof bad) => tried && bad[k];

  if (sent)
    return (
      <div className="co-done co-done-q" role="status" ref={card}><span className="co-done-ic"><Icon name="check" size={30} sw={2.6} /></span>
        <b>Đã gửi yêu cầu báo giá</b><span>Phòng kinh doanh sẽ gọi lại cho bạn trong giờ hành chính.</span>
        <span className="co-done-btns"><button className="btn co-btn-white" type="button" onClick={() => { setSent(false); setTried(false); setV(BLANK); }}>Gửi yêu cầu khác</button><Link className="btn btn-green" href="/san-pham">Xem các loại gạo</Link></span></div>
    );
  return (
    <form
      className="co-form co-q-form"
      noValidate
      ref={form}
      onSubmit={async (e) => {
        e.preventDefault();
        setTried(true);
        if (count) {
          const at = form.current?.querySelector<HTMLElement>(bad.name ? "[name=name]" : bad.phone ? "[name=phone]" : ".co-rice");
          at?.focus({ preventScroll: true });
          return at?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        if (!checkConsent()) return;
        const rice = rices.filter((r) => picked.includes(r.slug)).map((r) => r.name).join(", ");
        if (await send({ name: v.name, phone: v.phone, type: v.who, rice, qty: v.vol, note: v.note })) {
          setSent(true);
          setTimeout(() => card.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
        }
      }}
    >
      {tried && count > 0 && <div className="co-alert co-f-full" role="alert"><ErrIcon size={18} />Còn {count} ô cần điền trước khi gửi.</div>}
      <label className="field co-f-name">Họ tên<input className={`input${show("name") ? " err" : ""}`} name="name" value={v.name} onChange={set("name")} placeholder="Nguyễn Văn A" autoComplete="name" maxLength={80} aria-invalid={show("name")} />{show("name") && <Err>Nhập họ tên để phòng kinh doanh tiện liên hệ.</Err>}</label>
      <label className="field co-f-phone">Số điện thoại<input className={`input${show("phone") ? " err" : ""}`} name="phone" value={v.phone} onChange={set("phone")} inputMode="tel" placeholder="09xx xxx xxx" autoComplete="tel" maxLength={20} aria-invalid={show("phone")} />{show("phone") && <Err>Số điện thoại cần đủ 10 số, ví dụ 0912 345 678.</Err>}</label>
      <label className="field co-f-who">Bạn là<select className="input" value={v.who} onChange={set("who")}>{WHO.map((w) => <option key={w}>{w}</option>)}</select></label>
      <div className={`field co-f-rice co-f-full${show("rice") ? " err" : ""}`} role="group" aria-labelledby="co-rice-l"><span id="co-rice-l">Loại gạo quan tâm</span>
        <div className="co-rices">{rices.map((r) => { const on = picked.includes(r.slug); return <button key={r.slug} className="co-rice" type="button" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((s) => s !== r.slug) : [...p, r.slug]))}><span className="dot" style={{ background: on ? "#fff" : LINES[r.line].dot }} />{chipName(r)}</button>; })}</div>{show("rice") && <Err>Chọn ít nhất một loại gạo.</Err>}</div>
      <label className="field co-f-vol">Sản lượng mỗi tháng<select className="input" value={v.vol} onChange={set("vol")}>{VOLS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="field co-f-full co-f-txt">Ghi chú<textarea className="input" value={v.note} onChange={set("note")} placeholder="Nơi giao, quy cách bao…" maxLength={1000} /></label>
      {consentBox}
      <button className="btn btn-green btn-block co-f-full co-f-send" type="submit" disabled={busy}>{busy ? "Đang gửi…" : "Gửi yêu cầu báo giá"}</button>
      <span className="co-form-note co-f-full">Đã chọn {picked.length} loại gạo · phòng kinh doanh gọi lại trong giờ hành chính</span>
      <span className="co-form-note co-f-full co-m">Hoặc gọi phòng kinh doanh: <a href={telHref(hotline)}>{hotline}</a></span>
    </form>
  );
}

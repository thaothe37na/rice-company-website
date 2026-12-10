"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { Err } from "@/components/company/bits";
import { useLead } from "@/components/forms/use-lead";
import Icon from "@/components/ui/icon";
import { PROVINCES, telHref, validPhone } from "@/lib/catalog";

const VOLS = ["Dưới 1 tấn", "1 đến 5 tấn", "Trên 5 tấn"];
export type DealerFormHandle = { focusFor: (prov: string) => void };

export default function DealerForm({ prov: initial, hotline, ref }: { prov: string; hotline: string; ref?: Ref<DealerFormHandle> }) {
  const { busy, send, checkConsent, consentBox } = useLead("dealer");
  const [prov, setProv] = useState(initial || PROVINCES[0]);
  const [v, setV] = useState({ name: "", phone: "", addr: "", vol: VOLS[0] });
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const badName = tried && v.name.trim().length < 2;
  const badPhone = tried && !validPhone(v.phone);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  useImperativeHandle(ref, () => ({
    focusFor(p) {
      setProv(p);
      setTimeout(() => form.current?.querySelector<HTMLInputElement>("[name=name]")?.focus({ preventScroll: true }), 500);
    },
  }));

  if (sent)
    return (
      <div className="co-done" role="status"><span className="co-done-ic"><Icon name="check" size={28} sw={2.6} /></span>
        <b>Đã gửi đăng ký</b><span>Phòng kinh doanh sẽ gọi lại cho bạn trong giờ hành chính.</span>
        <span className="co-done-btns"><button className="btn btn-soft" type="button" onClick={() => { setSent(false); setTried(false); setV({ name: "", phone: "", addr: "", vol: VOLS[0] }); }}>Gửi đăng ký khác</button></span></div>
    );
  const provs = PROVINCES.includes(prov) || prov === "Tỉnh khác" ? PROVINCES : [...PROVINCES, prov];
  return (
    <form
      className="co-form co-dk-form"
      noValidate
      ref={form}
      onSubmit={async (e) => {
        e.preventDefault();
        setTried(true);
        const bad = v.name.trim().length < 2 ? "name" : !validPhone(v.phone) ? "phone" : "";
        if (bad) return form.current?.querySelector<HTMLInputElement>(`[name=${bad}]`)?.focus();
        if (!checkConsent()) return;
        if (await send({ name: v.name, phone: v.phone, type: "Đăng ký đại lý", qty: v.vol, place: [v.addr.trim(), prov].filter(Boolean).join(", ") })) setSent(true);
      }}
    >
      <label className="field co-f-name">Họ tên<input className={`input${badName ? " err" : ""}`} name="name" value={v.name} onChange={set("name")} placeholder="Nguyễn Văn A" autoComplete="name" maxLength={80} aria-invalid={badName} />{badName && <Err>Nhập họ tên người liên hệ.</Err>}</label>
      <label className="field co-f-phone">Số điện thoại<input className={`input${badPhone ? " err" : ""}`} name="phone" value={v.phone} onChange={set("phone")} inputMode="tel" placeholder="09xx xxx xxx" autoComplete="tel" maxLength={20} aria-invalid={badPhone} />{badPhone && <Err>Số điện thoại cần đủ 10 số, ví dụ 0912 345 678.</Err>}</label>
      <label className="field co-f-prov">Tỉnh, thành<select className="input" value={prov} onChange={(e) => setProv(e.target.value)}>{provs.map((p) => <option key={p}>{p}</option>)}<option>Tỉnh khác</option></select></label>
      <label className="field co-f-addr">Địa chỉ cửa hàng<input className="input" value={v.addr} onChange={set("addr")} placeholder="Số nhà, đường, phường hoặc xã" autoComplete="street-address" maxLength={160} /></label>
      <label className="field co-f-vol">Sản lượng dự kiến mỗi tháng<select className="input" value={v.vol} onChange={set("vol")}>{VOLS.map((x) => <option key={x}>{x}</option>)}</select></label>
      {consentBox}
      <button className="btn btn-green btn-block co-f-full co-f-send" type="submit" disabled={busy}>{busy ? "Đang gửi…" : "Gửi đăng ký"}</button>
      <span className="co-form-note co-f-full">Phòng kinh doanh gọi lại trong giờ hành chính. Hoặc gọi <a href={telHref(hotline)}>{hotline}</a></span>
    </form>
  );
}

"use client";

import Link from "next/link";
import { api } from "@/components/admin/api";
import { useLeaveGuard } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { addDays } from "@/components/admin/logic";
import { Area, Field, Head, Pick, RouteList, Seg, Slot, SwRow } from "@/components/admin/ui";
import { useForm } from "@/components/admin/use-form";
import { parsePromo, type PromoInput } from "@/components/admin/validate";
import { PROMO_COLORS, isPlaceholder, promoDates, promoStatus } from "@/lib/catalog";
import type { Promo, PromoTone } from "@/lib/types";

const LIST = "/quan-tri/khuyen-mai";
const blank = (today: string): PromoInput => ({
  title: "", tag: "", tone: "cao-cap", start: today, end: addDays(today, 30), apply: "", offer: "", text: "", img: "", imgD: "", alt: "", sticker: ["", "", ""],
  cta: { type: "lead", label: "Đăng ký nhận ưu đãi", href: "" }, cta2: { label: "", href: "/san-pham" }, notice: false, featured: false, hidden: false,
});
const ph = (t: string) => (isPlaceholder(t) ? "ph" : undefined);

/** Xem trước đúng bố cục điện thoại của trang Khuyến mãi. */
function Preview({ f, today }: { f: PromoInput; today: string }) {
  const c = PROMO_COLORS[f.tone];
  const st = promoStatus(f, today);
  const ended = st === "ended";
  const btn = f.cta.label.trim() && !ended && <span className={`ad-kmp-btn ${f.featured ? "yellow" : "soft"}`}>{f.cta.label}</span>;
  const pic = f.img ? <img src={f.img} alt="" /> : <span className="ad-kmp-noimg"><Ic n="image" s={26} w={1.8} />Chưa có ảnh</span>;
  const rows = [["Thời gian", promoDates(f)], ["Áp dụng", f.apply], ["Mức ưu đãi", f.offer]].filter(([, v]) => v.trim());
  if (f.featured)
    return (
      <div className="ad-kmp feat">
        <div className="ad-kmp-pic">{pic}
          {f.sticker.some((s) => s.trim()) && <span className="ad-kmp-stk"><span>{f.sticker[0]}<b>{f.sticker[1]}</b>{f.sticker[2]}</span></span>}
          <span className="ad-kmp-live"><i style={{ background: ended ? "var(--muted)" : "var(--green)" }} />{ended ? "Đã kết thúc" : st === "soon" ? "Sắp diễn ra" : "Đang diễn ra"}</span></div>
        <div className="ad-kmp-body"><b className="ad-kmp-h">{f.title || "Tên chương trình"}</b><p className={ph(f.text)}>{f.text || "Mô tả chương trình"}</p>
          {rows.length > 0 && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={ph(v)}>{v}</dd></div>)}</dl>}{btn}</div>
      </div>
    );
  return (
    <div className="ad-kmp"><div className="ad-kmp-pic sm">{pic}</div>
      <div className="ad-kmp-body"><span className="ad-kmp-tag" style={{ color: c.color }}><i style={{ background: c.dot }} />{f.tag || "Nhãn"}</span>{ended && <span className="ad-kmp-end">Đã kết thúc</span>}
        <b className="ad-kmp-h">{f.title || "Tên chương trình"}</b><p className={ph(f.text)}>{f.text || "Mô tả chương trình"}</p>{btn}</div></div>
  );
}

function when(f: PromoInput, today: string) {
  if (!f.start || !f.end) return "Chọn đủ ngày bắt đầu và kết thúc.";
  if (f.end < f.start) return "Ngày kết thúc đang trước ngày bắt đầu.";
  return `Hiện trên web: ${promoDates(f)} · ${{ now: "đang diễn ra", soon: "sắp tới, trang Khuyến mãi vẫn hiện chương trình", ended: "đã kết thúc, trang hiện nhãn “Đã kết thúc”" }[promoStatus(f, today)]}.`;
}

export default function PromoForm({ promo, today }: { promo?: Promo; today: string }) {
  const { id, ...rest } = promo ?? { id: "", ...blank(today) };
  const { f, set, errs, submit, dirty, busy, toast, router } = useForm<PromoInput>({ ...rest, sticker: [0, 1, 2].map((i) => rest.sticker[i] ?? "") }, ".ad-pf");
  useLeaveGuard(dirty);
  const save = () => {
    const r = parsePromo(f);
    submit(r, async (value) => {
      await api(id ? "PUT" : "POST", "promos", { id, item: value });
      toast(`${id ? "Đã lưu" : value.hidden ? "Đã lưu, đang ẩn" : "Đã đăng"} ${value.title}`);
      router.replace(LIST);
    });
  };
  const cta = (v: Partial<PromoInput["cta"]>) => set({ cta: { ...f.cta, ...v } }, "ctaLabel", "ctaHref");
  return (
    <>
      <Head crumb="Khuyến mãi" back={LIST} title={id ? "Sửa chương trình" : "Thêm chương trình khuyến mãi"}
        lead={id ? "Sửa rồi bấm Lưu thay đổi. Trang Khuyến mãi trên website đổi theo ngay." : "Điền nội dung, thời gian và chọn ảnh. Khung xem trước đổi theo khi bạn gõ."}
        actions={<><Link className="ad-btn" href={LIST}>Huỷ</Link><button className="ad-btn green" type="submit" form="ad-kmform" disabled={busy}>{busy ? "Đang lưu…" : id ? "Lưu thay đổi" : "Đăng chương trình"}</button></>} />
      <form className="ad-pf" id="ad-kmform" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="ad-pf-main">
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Nội dung</h2>
            <Field label="Tên chương trình" span value={f.title} maxLength={120} placeholder="Ví dụ: Gạo mới vụ mùa đã về kho" err={errs.title} onChange={(e) => set({ title: e.target.value })} />
            <Field label="Nhãn, đối tượng" value={f.tag} maxLength={60} placeholder="Gia đình, Đại lý mới, Bếp ăn…" err={errs.tag} hint="Chương trình nổi bật: nhãn hiện trên ảnh ở máy tính." onChange={(e) => set({ tag: e.target.value })} />
            <Pick label="Màu nhãn" value={f.tone} options={Object.entries(PROMO_COLORS).map(([k, v]) => [k, v.name] as const)} onChange={(e) => set({ tone: e.target.value as PromoTone })} />
            <Field label="Áp dụng cho" value={f.apply} maxLength={120} placeholder="Dòng gạo cao cấp" onChange={(e) => set({ apply: e.target.value })} />
            <Field label="Mức ưu đãi" value={f.offer} maxLength={160} placeholder="Giảm 10% đơn đầu" onChange={(e) => set({ offer: e.target.value })} />
            <Area label="Mô tả" span value={f.text} maxLength={400} placeholder="Hai đến ba câu: ai được ưu đãi, ưu đãi gì, đăng ký thế nào." err={errs.text} onChange={(e) => set({ text: e.target.value })} />
          </section>
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Thời gian</h2>
            <Field label="Ngày bắt đầu" type="date" value={f.start} err={errs.start} onChange={(e) => set({ start: e.target.value })} />
            <Field label="Ngày kết thúc" type="date" value={f.end} err={errs.end} onChange={(e) => set({ end: e.target.value })} />
            <p className="ad-hint span2">{when(f, today)}</p>
          </section>
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Ảnh</h2>
            <div className="ad-slots ad-slots-km span2">
              <Slot label="Ảnh chính (điện thoại)" src={f.img} ratio="5 / 4" hint="Ảnh chụp thật, ngang, từ 1200px. Không in chữ lên ảnh." err={errs.img} onChange={(img) => set({ img })} />
              <Slot label="Ảnh cho máy tính " opt="không bắt buộc" src={f.imgD} ratio="5 / 4" hint="Để trống thì dùng ảnh chính." rm onChange={(imgD) => set({ imgD })} />
            </div>
            <Field label="Mô tả ảnh (cho người khiếm thị và Google)" span value={f.alt} maxLength={200} placeholder="Cánh đồng lúa chín vụ mùa" onChange={(e) => set({ alt: e.target.value })} />
            {f.featured && <fieldset className="ad-field span2 ad-stk"><legend>Tem tròn trên ảnh (điện thoại)</legend>
              <div className="ad-grid3">{["Ưu đãi", "mùa gặt", "tháng 11"].map((p, i) => <input key={p} className="ad-input" aria-label={`Tem tròn, dòng ${i + 1}`} value={f.sticker[i]} maxLength={24} placeholder={p} onChange={(e) => set({ sticker: f.sticker.map((x, n) => (n === i ? e.target.value : x)) })} />)}</div>
              <span className="ad-hint">Ba dòng chữ ngắn. Để trống cả ba nếu không cần tem.</span></fieldset>}
          </section>
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Nút bấm</h2>
            <div className="ad-field span2"><span>Khi khách bấm nút</span>
              <Seg label="Khi khách bấm nút" cur={f.cta.type} onPick={(type) => cta({ type })} items={[["lead", "Mở form nhận ưu đãi"], ["link", "Mở một trang"]]} /></div>
            <Field label="Chữ trên nút" value={f.cta.label} maxLength={40} placeholder="Đăng ký nhận ưu đãi" err={errs.ctaLabel} hint={f.featured ? undefined : "Để trống thì thẻ chương trình không có nút."} onChange={(e) => cta({ label: e.target.value })} />
            {f.cta.type === "link"
              ? <Field label="Đường dẫn" value={f.cta.href} maxLength={300} placeholder="/san-pham?dong=cao-cap" err={errs.ctaHref} hint="Trang trong web bắt đầu bằng /, trang ngoài bắt đầu bằng https://" list="ad-routes" autoComplete="off" onChange={(e) => cta({ href: e.target.value })} />
              : <p className="ad-hint ad-km-leadnote">Mở popup nhận ưu đãi, khách để lại họ tên và số Zalo.</p>}
            {f.featured && <>
              <Field label="Nút phụ (máy tính)" value={f.cta2.label} maxLength={40} placeholder="Xem gạo cao cấp" hint="Không bắt buộc." onChange={(e) => set({ cta2: { ...f.cta2, label: e.target.value } })} />
              <Field label="Nút phụ dẫn tới" value={f.cta2.href} maxLength={300} placeholder="/san-pham" err={errs.cta2Href} list="ad-routes" autoComplete="off" onChange={(e) => set({ cta2: { ...f.cta2, href: e.target.value } }, "cta2Href")} />
            </>}
            <RouteList />
          </section>
        </div>
        <aside className="ad-pf-side" aria-label="Cài đặt chương trình">
          <section>
            <h2 className="ad-h3">Hiển thị</h2>
            <SwRow title="Hiện trên website" note="Tắt để lưu trước, đăng sau" on={!f.hidden} onClick={() => set({ hidden: !f.hidden })} />
            <SwRow title="Chương trình nổi bật" note="Hiện lớn đầu trang. Chỉ một chương trình" on={f.featured} onClick={() => set({ featured: !f.featured })} />
            {f.featured && <SwRow title="Nút xem thông báo" note="Thêm nút mở popup giới thiệu chương trình" on={f.notice} onClick={() => set({ notice: !f.notice })} />}
          </section>
          <section>
            <h2 className="ad-h3">Xem trước</h2>
            <span className="ad-hint">{f.featured ? "Khối nổi bật, bản điện thoại" : "Thẻ trong mục Chương trình khác"}</span>
            <div className="ad-kmp-wrap"><Preview f={f} today={today} /></div>
          </section>
        </aside>
      </form>
    </>
  );
}

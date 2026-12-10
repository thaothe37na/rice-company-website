"use client";

import { useState } from "react";
import { api } from "@/components/admin/api";
import { focusErr, useFileDrop, useRowDrag, useSave, useSynced } from "@/components/admin/hooks";
import Ic, { Grip } from "@/components/admin/icon";
import { moveItem } from "@/components/admin/logic";
import { Area, DelBtn, Dialog, Field, Head, Pick, ROUTES, Slot, Sw, useFilePick, useUpload } from "@/components/admin/ui";
import { type Errs, parseSlide, type SlideInput } from "@/components/admin/validate";
import type { Slide } from "@/lib/types";

const BLANK: SlideInput = { img: "", imgM: "", alt: "", place: "", label: "", title: "", lead: "", cta: "Xem các loại gạo", href: "/san-pham" };
const nn = (i: number) => String(i + 1).padStart(2, "0");

/** Quy cách banner cho bộ phận thiết kế LSTB. */
const Spec = () => (
  <section className="ad-spec" aria-labelledby="ad-spec-t">
    <div className="ad-spec-head"><h2 className="ad-h3" id="ad-spec-t">Quy cách ảnh banner</h2><span className="ad-hint">Gửi bộ phận thiết kế LSTB trước khi làm ảnh</span></div>
    <div className="ad-spec-grid">
      <div className="ad-spec-it">
        <span className="ad-spec-pic desk" aria-hidden="true"><i className="sh" /><i className="sf t" /><i className="sf b" /><i className="tx"><i /><i /><i /></i><i className="sub">Chủ thể</i><i className="mk t">80px</i><i className="mk b">140px</i></span>
        <div className="ad-spec-tx"><b><Ic n="desk" s={17} w={2} />Ảnh máy tính</b><span className="ad-spec-size num">2400×1000 px <span>tỉ lệ 12:5</span></span>
          <ul><li>Nửa trái bị phủ tối để đặt chữ; giữ chủ thể ở nửa phải.</li><li>Chừa 80px trên, 140px dưới.</li></ul></div>
      </div>
      <div className="ad-spec-it">
        <span className="ad-spec-pic mob" aria-hidden="true"><i className="sh" /><i className="sub">Chủ thể</i><i className="tx"><i /><i /><i /></i><i className="mk p">45%</i></span>
        <div className="ad-spec-tx"><b><Ic n="mobile" s={17} w={2} />Ảnh điện thoại</b><span className="ad-spec-size num">1080×1920 px <span>tỉ lệ 9:16</span></span>
          <ul><li>45% phía dưới bị phủ tối để đặt chữ; giữ chủ thể ở nửa trên.</li></ul></div>
      </div>
    </div>
    <ul className="ad-spec-all">
      <li><Ic n="close" s={15} w={2.4} />Không in chữ, logo hay nút lên ảnh, vì chữ do web đặt.</li>
      <li><Ic n="file" s={15} w={2} />Định dạng JPG hoặc WebP, dưới 500KB.</li>
      <li><Ic n="check" s={15} w={2.4} />Mỗi slide cần đủ 2 ảnh.</li>
    </ul>
  </section>
);

type Form = { id: string | null; at: number; item: SlideInput };
function SlideDialog({ form, onClose, onSaved }: { form: Form; onClose: () => void; onSaved: (l: Slide[]) => void }) {
  const [f, setF] = useState(form.item);
  const [errs, setErrs] = useState<Errs>({});
  const { busy, run, toast } = useSave();
  const set = (v: Partial<SlideInput>) => {
    setF((o) => ({ ...o, ...v }));
    setErrs((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in v))));
  };
  const fail = (bad: Errs) => {
    setErrs(bad);
    if (Object.keys(bad).length) focusErr(".ad-dlg");
  };
  function save() {
    const { value, errs: bad } = parseSlide(f);
    if (Object.keys(bad).length) return fail(bad);
    void run(async () => {
      const { list } = await api<{ list: Slide[] }>(form.id ? "PUT" : "POST", "slides", { id: form.id, item: value });
      toast(!form.id ? "Đã thêm slide, đang ẩn. Bật công tắc để hiện" : value.imgM ? "Đã lưu slide" : "Đã lưu slide. Còn thiếu ảnh điện thoại 1080×1920");
      onSaved(list);
    }, fail);
  }
  const remove = () =>
    run(async () => {
      const { list } = await api<{ list: Slide[] }>("DELETE", "slides", { id: form.id });
      toast("Đã xoá slide");
      onSaved(list);
    });
  return (
    <Dialog
      title={form.id ? `Sửa slide ${nn(form.at)}` : "Thêm slide"} sub={form.id ? "Thay đổi hiện ngay trên slide trang chủ." : "Slide mới được lưu ở trạng thái ẩn, bật khi đã sẵn sàng."}
      save="Lưu slide" busy={busy} dirty={!form.id || JSON.stringify(f) !== JSON.stringify(form.item)} onClose={onClose} onSubmit={save}
      extra={form.id && <DelBtn ask="Xoá slide?" label="Xác nhận xoá slide" busy={busy} onYes={remove} />}
    >
      <div className="ad-slots ad-slots-slide span2">
        <Slot label="Ảnh máy tính" src={f.img} ratio="12 / 5" hint="2400×1000 px" err={errs.img} spec={[2400, 1000, "máy tính"]} onChange={(img) => set({ img })} />
        <Slot label="Ảnh điện thoại" src={f.imgM} ratio="9 / 16" hint="1080×1920 px" rm empty="Chọn ảnh" spec={[1080, 1920, "điện thoại"]} onChange={(imgM) => set({ imgM })} />
      </div>
      {!f.imgM && <p className="ad-dlg-warn span2"><Ic n="warn" s={16} w={2} />Slide này chưa có ảnh điện thoại. Web sẽ cắt tạm ảnh máy tính, chủ thể có thể bị mất.</p>}
      <Field label="Dòng nhỏ phía trên" value={f.place} maxLength={60} placeholder="Cánh đồng Thái Bình" onChange={(e) => set({ place: e.target.value })} />
      <Field label="Nhãn trên thanh chuyển" value={f.label} maxLength={40} placeholder="Thái Bình" onChange={(e) => set({ label: e.target.value })} />
      <Field label="Tiêu đề" span value={f.title} maxLength={120} err={errs.title} onChange={(e) => set({ title: e.target.value })} />
      <Area label="Câu giới thiệu dưới tiêu đề" span value={f.lead} maxLength={300} onChange={(e) => set({ lead: e.target.value })} />
      <Field label="Chữ trên nút" value={f.cta} maxLength={40} err={errs.cta} onChange={(e) => set({ cta: e.target.value })} />
      <Pick label="Nút dẫn tới" value={f.href} err={errs.href} options={ROUTES.some(([v]) => v === f.href) ? ROUTES : [...ROUTES, [f.href, f.href] as [string, string]]} onChange={(e) => set({ href: e.target.value })} />
      <Field label="Mô tả ảnh (cho người khiếm thị và Google)" span value={f.alt} maxLength={200} placeholder="Cánh đồng lúa chín ở Thái Bình" onChange={(e) => set({ alt: e.target.value })} />
    </Dialog>
  );
}

/** Ô vàng trên hàng slide còn thiếu ảnh điện thoại. */
function MobSlot({ i, onUrl }: { i: number; onUrl: (url: string) => void }) {
  const up = useUpload();
  const take = (files: File[]) => up.send(files.slice(0, 1), "image", onUrl, true);
  const pick = useFilePick(take);
  const { over, drop } = useFileDrop(take);
  return (
    <>
      <button type="button" className={`ad-slide-pic mob empty ad-drop${over}`} {...drop} onClick={pick.open} disabled={up.busy} aria-label={`Thêm ảnh điện thoại cho slide ${i + 1}`}><Ic n="plus" s={18} w={2.2} /><span>{up.busy ? "Đang tải…" : "Ảnh điện thoại"}</span></button>
      {pick.input}
    </>
  );
}

export default function Slides({ initial }: { initial: Slide[] }) {
  const [list, setList] = useSynced(initial);
  const [form, setForm] = useState<Form | null>(null);
  const { busy, run, toast } = useSave();
  const up = useUpload();
  const miss = list.filter((s) => !s.imgM).length;

  const save = (next: Slide[], method: "PATCH" | "PUT", body: object, msg: string) => {
    if (busy) return;
    const was = list;
    setList(next);
    void run(async () => {
      await api(method, "slides", body);
      toast(msg);
    }, () => setList(was));
  };
  const move = (from: number, to: number) => {
    const next = moveItem(list, from, to);
    if (next !== list) save(next, "PATCH", { order: next.map((s) => s.id) }, "Đã đổi thứ tự slide");
  };
  const toggle = (s: Slide) => {
    if (s.on && list.filter((x) => x.on).length === 1) return toast("Trang chủ cần ít nhất 1 slide đang bật");
    save(list.map((x) => (x.id === s.id ? { ...x, on: !s.on } : x)), "PATCH", { id: s.id, on: !s.on }, s.on ? "Slide đã ẩn khỏi trang chủ" : "Slide đã bật trên trang chủ");
  };
  const addMob = (s: Slide, i: number, imgM: string) => {
    const { id, on: _on, ...item } = { ...s, imgM };
    save(list.map((x) => (x.id === id ? { ...x, imgM } : x)), "PUT", { id, item }, `Đã thêm ảnh điện thoại cho slide ${i + 1}`);
  };
  const add = (files: File[]) => up.send(files.slice(0, 1), "image", (img) => setForm({ id: null, at: list.length, item: { ...BLANK, img } }), true);
  const pick = useFilePick(add);
  const { over, drop } = useFileDrop(add);
  const drag = useRowDrag(move);

  return (
    <>
      <Head
        crumb="Slide trang chủ" title="Slide trang chủ" lead="Kéo để đổi thứ tự. Slide tự chuyển sau 7 giây. Mỗi slide có một ảnh cho máy tính và một ảnh cho điện thoại."
        actions={<button type="button" className="ad-btn green" onClick={pick.open} disabled={up.busy}><Ic n="plus" s={17} w={2.2} />{up.busy ? "Đang tải ảnh…" : "Thêm slide"}</button>}
      />
      <Spec />
      {miss > 0 && <p className="ad-slides-warn" role="status"><Ic n="warn" s={16} w={2} />{miss} slide chưa có ảnh điện thoại. Trên điện thoại, web đang cắt tạm ảnh máy tính.</p>}
      <div className="ad-slides">
        {list.map((s, i) => {
          const { id, on, ...item } = s;
          return (
            <div key={id} className={`ad-slide${on ? "" : " off"}${s.imgM ? "" : " nom"}${drag.cls(i)}`} {...drag.row(i)}>
              <span className="ad-order">
                <span className="ad-grip" title="Kéo để đổi thứ tự"><Grip /></span>
                <button type="button" aria-label={`Đưa slide ${i + 1} lên`} disabled={i === 0} onClick={() => move(i, i - 1)}><Ic n="up" s={16} w={2.2} /></button>
                <button type="button" aria-label={`Đưa slide ${i + 1} xuống`} disabled={i === list.length - 1} onClick={() => move(i, i + 1)}><Ic n="down" s={16} w={2.2} /></button>
              </span>
              <span className="ad-slide-n">{nn(i)}</span>
              <span className="ad-slide-pics">
                <span className="ad-slide-pic desk"><img src={s.img} alt={`${s.alt}, ảnh máy tính`} /><span className="ad-slide-chip"><Ic n="desk" s={12} w={2.2} />Máy tính</span></span>
                {s.imgM
                  ? <span className="ad-slide-pic mob"><img src={s.imgM} alt={`${s.alt}, ảnh điện thoại`} /><span className="ad-slide-chip"><Ic n="mobile" s={12} w={2.2} /><span className="sr">Điện thoại</span></span></span>
                  : <MobSlot i={i} onUrl={(url) => addMob(s, i, url)} />}
              </span>
              <span className="ad-slide-tx">
                <span className="ad-slide-place"><i />{s.place}</span><b>{s.title}</b><span className="ad-slide-cta">Nút: {s.cta} → <span className="num">{s.href}</span></span>
                {!s.imgM && <span className="ad-slide-warn"><Ic n="warn" s={15} w={2} />Thiếu ảnh điện thoại 1080×1920</span>}
              </span>
              <span className="ad-slide-ctl"><span className="ad-slide-st">{on ? "Đang hiện" : "Đang ẩn"}</span><Sw on={on} label={`Bật tắt slide ${i + 1}`} onClick={() => toggle(s)} /><button type="button" className="ad-tbtn" onClick={() => setForm({ id, at: i, item })}>Sửa</button></span>
            </div>
          );
        })}
        {!list.length && <p className="ad-empty">Chưa có slide nào. Kéo ảnh vào ô bên dưới để thêm.</p>}
      </div>
      <button type="button" className={`ad-dropzone ad-drop${over}`} {...drop} onClick={pick.open} disabled={up.busy}>
        <span className="ad-dropzone-i"><Ic n="upload" s={22} w={2} /></span>
        <span><b>{up.busy ? "Đang tải ảnh lên…" : "Kéo thả ảnh máy tính vào đây để thêm slide"}</b><span>Ảnh 2400×1000, JPG hoặc WebP dưới 500KB. Sau đó thêm ảnh điện thoại 1080×1920 trong hộp Sửa slide.</span></span>
      </button>
      {pick.input}
      {form && <SlideDialog form={form} onClose={() => setForm(null)} onSaved={(l) => { setList(l); setForm(null); }} />}
    </>
  );
}

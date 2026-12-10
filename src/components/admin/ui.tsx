"use client";

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import Link from "next/link";
import { ApiFail, upload } from "@/components/admin/api";
import { useFileDrop } from "@/components/admin/hooks";
import Ic, { Grip } from "@/components/admin/icon";
import { useToast } from "@/components/shell/toast";

export function Sw({ on, label, onClick, disabled }: { on: boolean; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="ad-sw" role="switch" aria-checked={on} aria-label={label} onClick={onClick} disabled={disabled}>
      <span><i /></span>
    </button>
  );
}

export function Head({ crumb, back, title, lead, actions }: { crumb: string; back?: string; title: string; lead?: string; actions?: ReactNode }) {
  return (
    <div className="ad-head">
      <div className="ad-head-tx">
        {back ? <Link className="ad-crumb" href={back}>Quản trị / {crumb}</Link> : <span className="ad-crumb">Quản trị / {crumb}</span>}
        <h1 className="ad-h1">{title}</h1>
        {lead && <p className="ad-lead">{lead}</p>}
      </div>
      {actions && <div className="ad-actions">{actions}</div>}
    </div>
  );
}

/** Thanh tab; phím trái phải để chuyển như chuẩn tablist. */
export function Tabs<T extends string>({ label, items, cur, onPick, idOf }: { label: string; items: [T, string, number?][]; cur: T; onPick: (id: T) => void; idOf?: (id: T) => { id: string; panel: string } }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (items.findIndex(([id]) => id === cur) + step + items.length) % items.length;
    onPick(items[i][0]);
    (e.currentTarget.children[i] as HTMLElement).focus();
  };
  return (
    <div className="ad-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
      {items.map(([id, t, n]) => (
        <button key={id} type="button" role="tab" id={idOf?.(id).id} aria-controls={idOf?.(id).panel} aria-selected={id === cur} tabIndex={id === cur ? 0 : -1} onClick={() => onPick(id)}>
          {t}
          {n !== undefined && <span className="ad-count">{n}</span>}
        </button>
      ))}
    </div>
  );
}

/** Nhãn cột, chỉ hiện ở dạng thẻ trên màn nhỏ. */
export const Lbl = ({ children }: { children: ReactNode }) => <span className="ad-lbl">{children}</span>;
export const Err = ({ children }: { children?: string }) => (children ? <span className="err-msg" role="alert">{children}</span> : null);

type Base = { label: ReactNode; err?: string; hint?: ReactNode; span?: boolean };
export function Field({ label, err, hint, span, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`ad-field${span ? " span2" : ""}`}>
      {label}
      <input className={`ad-input${err ? " err" : ""}`} aria-invalid={!!err} {...rest} />
      <Err>{err}</Err>
      {hint && <span className="ad-hint">{hint}</span>}
    </label>
  );
}
export function Area({ label, err, hint, span, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={`ad-field${span ? " span2" : ""}`}>
      {label}
      <textarea className={`ad-input ad-ta${err ? " err" : ""}`} aria-invalid={!!err} {...rest} />
      <Err>{err}</Err>
      {hint && <span className="ad-hint">{hint}</span>}
    </label>
  );
}
export function Pick({ label, err, hint, span, options, ...rest }: Base & { options: (string | readonly [string, string])[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`ad-field${span ? " span2" : ""}`}>
      {label}
      <select className={`ad-input${err ? " err" : ""}`} aria-invalid={!!err} {...rest}>
        {options.map((o) => {
          const [v, t] = typeof o === "string" ? [o, o] : o;
          return <option key={v} value={v}>{t}</option>;
        })}
      </select>
      <Err>{err}</Err>
      {hint && <span className="ad-hint">{hint}</span>}
    </label>
  );
}

/** Chọn một trong vài nút. */
export function Seg<T extends string>({ label, items, cur, onPick }: { label: string; items: [T, string][]; cur: T; onPick: (id: T) => void }) {
  return (
    <div className="ad-seg" role="radiogroup" aria-label={label}>
      {items.map(([id, t]) => <button key={id} type="button" role="radio" aria-checked={id === cur} onClick={() => onPick(id)}>{t}</button>)}
    </div>
  );
}
export const SwRow = ({ title, note, on, onClick, boxed }: { title: string; note: string; on: boolean; onClick: () => void; boxed?: boolean }) => (
  <div className={`ad-swrow${boxed ? " boxed span2" : ""}`}><span><b>{title}</b><span>{note}</span></span><Sw on={on} label={title} onClick={onClick} /></div>
);

/** Hỏi lại ngay tại chỗ trước khi xoá. Esc hoặc Huỷ để thôi. */
export function Ask({ text, label, busy, onYes, onNo }: { text: string; label: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  const no = useRef<HTMLButtonElement>(null);
  useEffect(() => no.current?.focus(), []);
  return (
    <span className="ad-ask" role="alertdialog" aria-label={label} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onNo(); } }}>
      <span>{text}</span>
      <button type="button" className="ad-btn sm red" onClick={onYes} disabled={busy}>{busy ? "Đang xoá…" : "Xoá"}</button>
      <button type="button" className="ad-btn sm" onClick={onNo} disabled={busy} ref={no}>Huỷ</button>
    </span>
  );
}
/** Nút Xoá đỏ, bấm thì đổi thành câu hỏi. */
export function DelBtn({ ask, label, busy, onYes, children = "Xoá" }: { ask: string; label: string; busy?: boolean; onYes: () => void; children?: ReactNode }) {
  const [on, setOn] = useState(false);
  return on
    ? <Ask text={ask} label={label} busy={busy} onYes={onYes} onNo={() => setOn(false)} />
    : <button type="button" className="ad-tbtn red" onClick={() => setOn(true)} disabled={busy}>{children}</button>;
}

/** Tay nắm kéo hàng; dùng bàn phím thì bấm mũi tên lên, xuống. */
export function GripBtn({ name, onStep }: { name: string; onStep: (step: 1 | -1) => void }) {
  return (
    <button
      type="button" className="ad-grip" title="Kéo để đổi thứ tự, hoặc bấm mũi tên lên xuống" aria-label={`Đổi thứ tự ${name}: bấm mũi tên lên hoặc xuống`}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        onStep(e.key === "ArrowUp" ? -1 : 1);
      }}
    ><Grip /></button>
  );
}

// ---------- hộp thoại ----------
export function Dialog({ title, sub, save, busy, dirty, onClose, onSubmit, extra, children }: {
  title: string; sub: string; save?: string; busy?: boolean; dirty?: boolean; onClose: () => void; onSubmit?: () => void; extra?: ReactNode; children: ReactNode;
}) {
  const box = useRef<HTMLFormElement>(null);
  const close = () => {
    if (!busy && (!dirty || window.confirm("Bỏ các thay đổi chưa lưu?"))) onClose();
  };
  const latest = useRef(close);
  latest.current = close;

  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    const items = () => [...(box.current?.querySelectorAll<HTMLElement>("button, input:not([tabindex='-1']), select, textarea, a[href]") ?? [])].filter((x) => !(x as HTMLButtonElement).disabled);
    (box.current?.querySelector<HTMLElement>(".ad-input") ?? items()[0])?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") return latest.current();
      if (e.key !== "Tab") return;
      const els = items();
      const edge = e.shiftKey ? els[0] : els[els.length - 1];
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? els[els.length - 1] : els[0])?.focus();
    };
    document.addEventListener("keydown", onKey);
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = was;
      last?.focus?.();
    };
  }, []);

  return (
    <div className="ad-dlg-wrap anim">
      <button type="button" className="ad-dlg-scrim" aria-label="Đóng" tabIndex={-1} onClick={close} />
      <form
        className="ad-dlg" role="dialog" aria-modal="true" aria-labelledby="ad-dlg-t" noValidate ref={box}
        onSubmit={(e: FormEvent) => { e.preventDefault(); if (!busy) onSubmit?.(); }}
      >
        <div className="ad-dlg-head">
          <span><b id="ad-dlg-t">{title}</b><span>{sub}</span></span>
          <button type="button" className="ad-close" aria-label="Đóng" onClick={close}><Ic n="close" s={17} w={2.2} /></button>
        </div>
        <div className="ad-dlg-body ad-grid2">{children}</div>
        <div className="ad-dlg-foot">
          {extra && <span className="ad-dlg-extra">{extra}</span>}
          <button type="button" className="ad-btn" onClick={close} disabled={busy}>{save ? "Huỷ" : "Đóng"}</button>
          {save && <button type="submit" className="ad-btn green" disabled={busy}>{busy ? "Đang lưu…" : save}</button>}
        </div>
      </form>
    </div>
  );
}

// ---------- tải file ----------
const IMG_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
/** Tải nhiều file lần lượt, báo lỗi từng file mà không bỏ các file đã tải xong. */
export function useUpload() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const send = async (files: File[], kind: "image" | "pdf", onUrl: (url: string, file: File) => void, wide = false) => {
    const ok = files.filter((f) => (kind === "pdf" ? f.type === "application/pdf" || /\.pdf$/i.test(f.name) : /^image\//.test(f.type)));
    if (!ok.length) return toast(kind === "pdf" ? "Chọn file PDF" : "Chọn file ảnh JPG, PNG hoặc WebP");
    setBusy(true);
    for (const f of ok) {
      try {
        onUrl(await upload(f, wide), f);
      } catch (e) {
        toast(`${f.name}: ${e instanceof ApiFail ? e.message : "không tải lên được"}`);
      }
    }
    setBusy(false);
  };
  return { busy, send };
}
/** Ô chọn file ẩn; `open()` để mở. */
export function useFilePick(onFiles: (f: File[]) => void, { pdf, multiple }: { pdf?: boolean; multiple?: boolean } = {}) {
  const ref = useRef<HTMLInputElement>(null);
  return {
    open: () => ref.current?.click(),
    input: (
      <input
        ref={ref} type="file" className="sr" accept={pdf ? "application/pdf" : IMG_ACCEPT} multiple={multiple} tabIndex={-1} aria-hidden="true"
        onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) onFiles(f); }}
      />
    ),
  };
}

/** Ảnh lệch tỉ lệ thì báo, vì web sẽ cắt bớt. */
function checkRatio(file: File, [w, h, name]: [number, number, string], warn: (m: string) => void) {
  const url = URL.createObjectURL(file);
  const im = new Image();
  im.onload = () => {
    if (Math.abs(im.naturalWidth / im.naturalHeight - w / h) > 0.03) warn(`Ảnh ${name} ${im.naturalWidth}×${im.naturalHeight}, chưa đúng ${w}×${h}. Web sẽ cắt bớt`);
    URL.revokeObjectURL(url);
  };
  im.onerror = () => URL.revokeObjectURL(url);
  im.src = url;
}

/** Ô chọn ảnh: xem trước, bấm hoặc kéo thả để đổi. */
export function Slot({ label, opt, src, alt, ratio, hint, err, rm, empty, spec, onChange }: {
  label: string; opt?: string; src: string; alt?: string; ratio: string; hint?: string; err?: string; rm?: boolean; empty?: string; spec?: [number, number, string]; onChange: (url: string) => void;
}) {
  const toast = useToast();
  const up = useUpload();
  const take = (files: File[]) =>
    up.send(files.slice(0, 1), "image", (url, f) => {
      onChange(url);
      if (spec) checkRatio(f, spec, toast);
    }, (spec?.[0] ?? 0) > 1600);
  const pick = useFilePick(take);
  const { over, drop } = useFileDrop(take);
  return (
    <div className="ad-slot">
      <span className="ad-slot-l">{label}{opt && <span className="ad-opt">{opt}</span>}</span>
      <div className={`ad-slot-box ad-drop${err ? " err" : ""}${src ? "" : " empty"}${over}`} style={{ aspectRatio: ratio }} {...drop}>
        {src && <img src={src} alt={alt ?? ""} />}
        <button type="button" className="ad-slot-btn" onClick={pick.open} disabled={up.busy} aria-label={`${src ? "Đổi ảnh" : "Chọn ảnh"}: ${label}`}>
          {up.busy
            ? <span className={src ? "ad-slot-chg" : ""}>Đang tải…</span>
            : src ? <span className="ad-slot-chg"><Ic n="upload" s={14} w={2.2} />Đổi ảnh</span> : <><Ic n="upload" s={20} w={2} /><span>{empty ?? "Bấm hoặc kéo thả ảnh"}</span></>}
        </button>
      </div>
      {pick.input}
      {src && rm && <button type="button" className="ad-tbtn muted ad-slot-rm" onClick={() => onChange("")}>Gỡ ảnh</button>}
      {hint && <span className="ad-hint">{hint}</span>}
      <Err>{err}</Err>
    </div>
  );
}

/** Danh sách dòng nhập (thông số, bước nấu, thẻ): thêm, bớt từng dòng. */
export function Rows({ label, hint, rows, cols, onChange, add, max = 12, err }: {
  label: string; hint?: string; rows: string[][]; cols: { ph: string; label: string; list?: string }[]; onChange: (rows: string[][]) => void; add: string; max?: number; err?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const set = (i: number, c: number, v: string) => onChange(rows.map((r, n) => (n === i ? r.map((x, m) => (m === c ? v : x)) : r)));
  return (
    <div className="ad-field span2" role="group" aria-label={label} ref={box}>
      <span>{label}</span>
      {rows.map((r, i) => (
        <div className={`ad-rowin${cols.length > 2 ? " three" : cols.length > 1 ? " two" : ""}`} key={i}>
          {cols.map((c, m) => (
            <input key={c.label} className="ad-input" value={r[m] ?? ""} placeholder={c.ph} aria-label={`${c.label}, dòng ${i + 1}`} list={c.list} maxLength={300} onChange={(e) => set(i, m, e.target.value)} />
          ))}
          <button type="button" className="ad-rowin-x" aria-label={`Bỏ dòng ${i + 1}`} onClick={() => onChange(rows.filter((_, n) => n !== i))}><Ic n="close" s={15} w={2.2} /></button>
        </div>
      ))}
      <Err>{err}</Err>
      {hint && <span className="ad-hint">{hint}</span>}
      {rows.length < max && (
        <button
          type="button" className="ad-tbtn ad-rowin-add"
          onClick={() => {
            onChange([...rows, cols.map(() => "")]);
            requestAnimationFrame(() => [...(box.current?.querySelectorAll<HTMLInputElement>(".ad-rowin") ?? [])].at(-1)?.querySelector("input")?.focus());
          }}
        ><Ic n="plus" s={15} w={2.2} />{add}</button>
      )}
    </div>
  );
}

/** Trang web nút có thể dẫn tới. */
export const ROUTES: [string, string][] = ["/san-pham", "/san-pham?dong=cao-cap", "/san-pham?dong=bep-an", "/san-pham?dong=lam-hang", "/gioi-thieu", "/truy-xuat", "/khuyen-mai", "/dai-ly", "/tin-tuc", "/lien-he"].map((r) => [r, r]);
export const RouteList = () => <datalist id="ad-routes">{ROUTES.map(([v]) => <option key={v} value={v} />)}</datalist>;

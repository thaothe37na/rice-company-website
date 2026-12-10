"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Img } from "@/lib/types";

/** Ảnh lớn + ảnh nhỏ, vuốt được trên điện thoại. */
export function Gallery({ images, line }: { images: Img[]; line: { name: string; color: string; dot: string } }) {
  const [i, setI] = useState(0);
  const x0 = useRef<number | null>(null);
  const n = images.length;
  const cur = images[i];
  if (!cur) return null;
  return (
    <div className="sp-gal">
      <div
        className="sp-gal-main"
        onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (x0.current === null) return;
          const dx = e.changedTouches[0].clientX - x0.current;
          x0.current = null;
          if (Math.abs(dx) > 40) setI((v) => (v + (dx < 0 ? 1 : -1) + n) % n);
        }}
      >
        <img key={cur.src} src={cur.src} alt={cur.alt} />
        <span className="sp-gal-tag m-only" style={{ color: line.color }}><span className="dot" style={{ background: line.dot }} />{line.name}</span>
        {n > 1 && <span className="sp-gal-cnt">{i + 1} / {n}</span>}
      </div>
      {n > 1 && <div className="sp-thumbs">{images.map((x, k) => <button key={x.src + k} type="button" className={k === i ? "on" : ""} aria-label={`Xem ảnh ${k + 1}: ${x.label || x.alt}`} aria-pressed={k === i} onClick={() => setI(k)}><img src={x.src} alt="" /></button>)}</div>}
    </div>
  );
}

/** Nhóm nút chọn một, đổi được bằng phím mũi tên. */
export function Packs({ packs, initial }: { packs: string[]; initial: number }) {
  const [i, setI] = useState(Math.min(initial, packs.length - 1));
  const box = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = (i + d + packs.length) % packs.length;
    setI(k);
    (box.current?.children[k] as HTMLElement | undefined)?.focus();
  };
  if (!packs.length) return null;
  return (
    <>
      <div className="sp-pack-h"><b id="sp-pack-l">Quy cách đóng gói</b><span aria-live="polite">Đang chọn: {packs[i]}</span></div>
      <div className="sp-packs" role="radiogroup" aria-labelledby="sp-pack-l" ref={box} onKeyDown={onKey}>
        {packs.map((k, n) => <button key={k} type="button" role="radio" aria-checked={n === i} tabIndex={n === i ? 0 : -1} onClick={() => setI(n)}>{k}</button>)}
      </div>
    </>
  );
}

/** Ba tab thông tin trên điện thoại. */
export function InfoTabs({ tabs }: { tabs: { id: string; label: string; body: ReactNode }[] }) {
  const [on, setOn] = useState(tabs[0].id);
  return (
    <section className="sp-info m-only" aria-label="Thông tin sản phẩm">
      <div className="tabs sp-info-tabs" role="tablist" aria-label="Thông tin sản phẩm">
        {tabs.map((t) => <button key={t.id} className={`tab${t.id === on ? " on" : ""}`} type="button" role="tab" id={`sp-tab-${t.id}`} aria-controls="sp-panel" aria-selected={t.id === on} onClick={() => setOn(t.id)}>{t.label}</button>)}
      </div>
      <div className="sp-panel" id="sp-panel" role="tabpanel" aria-labelledby={`sp-tab-${on}`}>{tabs.find((t) => t.id === on)?.body}</div>
    </section>
  );
}

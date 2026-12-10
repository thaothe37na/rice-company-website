"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import type { Slide } from "@/lib/types";

const STEP = 6500;

/** Slide đầu trang: tự chuyển, vuốt trên điện thoại, dừng khi khách đang đọc hoặc bật giảm chuyển động. */
export default function Hero({ slides, film }: { slides: Slide[]; film: boolean }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const x0 = useRef<number | null>(null);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || hold || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), STEP);
    return () => clearTimeout(t);
  }, [i, n, hold]);

  const s = slides[i];
  if (!s) return null;
  return (
    <section
      className="hb-hero"
      aria-label="Giới thiệu"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (x0.current === null) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (Math.abs(dx) > 40) setI((v) => (v + (dx < 0 ? 1 : -1) + n) % n);
      }}
    >
      <div className="hb-slide" key={s.id}>
        <picture>
          {s.imgM && <source media="(max-width: 699px)" srcSet={s.imgM} />}
          <img className="hb-hero-img" src={s.img} alt={s.alt} fetchPriority={i === 0 ? "high" : "auto"} />
        </picture>
        <div className="hb-hero-tx"><span className="eyebrow">{s.place}</span><h1>{s.title}</h1><p>{s.lead}</p>
          <span className="hb-hero-cta"><Link className="btn btn-yellow" href={s.href}>{s.cta}</Link>{film && <Link className="btn btn-ghost" href="/gioi-thieu?phim=1"><Icon name="play" size={14} />Xem phim 3 phút</Link>}</span></div>
      </div>
      {n > 1 && (
        <div className="hb-ctrl"><span className="hb-count"><b>{String(i + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}</span>
          <span className="hb-bars" role="tablist" aria-label="Chọn ảnh" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>{slides.map((x, k) => <button key={x.id} type="button" role="tab" className={k === i && !hold ? "run" : ""} aria-selected={k === i} aria-label={x.label || x.title} onClick={() => setI(k)}><i /></button>)}</span></div>
      )}
      {slides.slice(i + 1, i + 2).map((x) => <link key={x.id} rel="prefetch" as="image" href={x.img} />)}
    </section>
  );
}

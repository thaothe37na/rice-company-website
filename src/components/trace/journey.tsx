"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Grain, TIcon } from "@/components/trace/bits";
import { ScanCount, useScans } from "@/components/trace/scans";
import Icon from "@/components/ui/icon";

export type Step = { side: string; sub: string; img: string; alt: string; title: string; text: string; kv: [string, string][] };

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isDesk = () => matchMedia("(min-width: 1000px)").matches;

/**
 * Hành trình bao gạo: hạt gạo chạy dọc theo chặng đang chọn.
 * Máy tính: cuộn trang là chặng đổi theo. Điện thoại: chặng mở ra khi chạm.
 */
export default function Journey({ code, steps }: { code: string; steps: Step[] }) {
  const scans = useScans();
  const all: (Step & { you?: boolean })[] = [
    ...steps,
    { side: "Tới tay bạn", sub: "Hôm nay", img: "/img/bat-com-trang.jpg", alt: "Bát cơm trắng", title: "Bao gạo trên tay bạn", text: `Đây là lần quét thứ ${scans} của mã này. Nếu bạn vừa mua mà mã đã bị quét nhiều lần, hãy báo cho chúng tôi.`, kv: [["Lượt quét", `Lần thứ ${scans}`]], you: true },
  ];
  const last = all.length - 1;
  const [at, setAt] = useState(0);
  const tl = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const grain = useRef<HTMLSpanElement>(null);
  // trạng thái của vòng vẽ, không cần React vẽ lại
  const m = useRef({ at: 0, y: null as number | null, raf: 0, until: 0, prev: 0, lock: 0, ov: null as { y: number; until: number } | null });

  const marks = () => [...(tl.current?.querySelectorAll<HTMLElement>(".tx-mk") ?? [])];
  const stops = () => [...(tl.current?.querySelectorAll<HTMLElement>(".tx-st") ?? [])];
  const ys = () => {
    const t = tl.current!.getBoundingClientRect().top;
    return marks().map((x) => { const r = x.getBoundingClientRect(); return r.top + r.height / 2 - t; });
  };

  const kick = useCallback((ms = 120) => {
    const s = m.current;
    s.until = Math.max(s.until, performance.now() + ms);
    if (s.raf) return;
    s.prev = 0;
    const frame = (now: number) => {
      s.raf = 0;
      if (!tl.current) return;
      const Y = ys();
      const target = s.ov && now < s.ov.until ? s.ov.y : Y[s.at];
      if (s.y === null || reduce()) s.y = target;
      else {
        s.y += (target - s.y) * (1 - Math.exp(-Math.min(64, now - (s.prev || now)) / 150));
        if (Math.abs(target - s.y) < 0.4) s.y = target;
      }
      s.prev = now;
      const y = s.y;
      line.current!.style.top = fill.current!.style.top = `${Y[0]}px`;
      line.current!.style.height = `${Y[Y.length - 1] - Y[0]}px`;
      fill.current!.style.height = `${Math.max(0, y - Y[0])}px`;
      const g = grain.current!.firstElementChild as SVGElement;
      g.style.transform = `translateY(${y}px)`;
      g.classList.toggle("moving", Math.abs(target - y) > 2);
      stops().forEach((el, i) => el.classList.toggle("reached", Y[i] <= y + 1));
      if (now < s.until || y !== target) s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  }, []);

  const go = useCallback((i: number, scroll: boolean) => {
    const s = m.current;
    const prev = s.at;
    if (i === prev && !scroll) return;
    const desk = isDesk();
    const behavior = reduce() ? "auto" as const : "smooth" as const;
    const S = stops();
    // điện thoại: chặng cũ phía trên sẽ thu lại, tính trước vị trí cuối để hạt gạo đi thẳng tới đích
    const shrink = prev < i ? S[prev].querySelector<HTMLElement>(".tx-st-body")!.offsetHeight : 0;
    if (!desk && i !== prev) {
      s.ov = { y: ys()[i] - shrink, until: performance.now() + 560 };
      if (scroll) {
        const hd = document.getElementById("hd")?.getBoundingClientRect().bottom ?? 0;
        window.scrollTo({ top: Math.max(0, S[i].getBoundingClientRect().top + scrollY - shrink - hd - 12), behavior });
      }
    }
    if (scroll && desk) {
      s.lock = performance.now() + 1400;
      window.scrollTo({ top: Math.max(0, marks()[i].getBoundingClientRect().top + scrollY - innerHeight * 0.45), behavior });
    }
    s.at = i;
    setAt(i);
    kick(900);
  }, [kick]);

  useEffect(() => {
    const s = m.current;
    const onScroll = () => {
      if (!isDesk() || performance.now() < s.lock) return;
      const a = innerHeight * 0.5;
      let i = 0;
      marks().forEach((x, k) => { if (x.getBoundingClientRect().top <= a) i = k; });
      go(i, false);
    };
    const unlock = () => { s.lock = 0; };
    const ro = new ResizeObserver(() => kick(120));
    ro.observe(tl.current!);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("wheel", unlock, { passive: true });
    addEventListener("touchstart", unlock, { passive: true });
    kick(300);
    return () => {
      ro.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("wheel", unlock);
      removeEventListener("touchstart", unlock);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [go, kick]);

  return (
    <section className="wrap tx-jr" aria-label="Hành trình của bao gạo">
      <div className="tx-jr-head">
        <div><span className="eyebrow tx-jr-e m-only">Chặng {at + 1}/{all.length} · {all[at].side}</span>
          <h2 className="h2">Hành trình của bao gạo này</h2></div>
        <p className="lead"><span className="m-only">Chạm vào từng chặng để đi theo hạt gạo, từ cánh đồng tới nhà bạn.</span><span className="d-only">Kéo xuống để đi theo hạt gạo, từ cánh đồng tới nhà bạn. Chọn một chặng để xem chi tiết.</span></p>
      </div>
      <div className="tx-tabs" role="tablist" aria-label="Các chặng">{all.map((s, i) => <button key={s.title} type="button" className={`tx-tab${i === at ? " on" : ""}`} role="tab" aria-selected={i === at} onClick={() => go(i, true)}><span>{String(i + 1).padStart(2, "0")}</span>{s.side}</button>)}</div>
      <div className="tx-tl" ref={tl}>
        <span className="tx-line" ref={line} aria-hidden="true" /><span className="tx-fill" ref={fill} aria-hidden="true" />
        <span ref={grain} style={{ display: "contents" }}><Grain className="tx-grain" /></span>
        {all.map((s, i) => (
          <div key={s.title} className={`tx-st ${i % 2 ? "r" : "l"}${i === at ? " is-cur" : ""}${s.you ? " you" : ""}`} style={{ ["--row" as string]: i + 1 }}>
            <span className="tx-mk" aria-hidden="true"><i><Icon name="check" size={11} sw={3.5} /></i></span>
            <button className="tx-st-hd" type="button" aria-expanded={i === at} aria-controls={`tx-st-${i}`} aria-label={`Chặng ${i + 1}: ${s.side}`} onClick={() => go(i, true)}>
              <span className="tx-st-txt"><span className="k"><span className="d-only">Chặng </span>{String(i + 1).padStart(2, "0")}<span className="m-only"> · {s.sub}</span></span><b>{s.side}</b><span className="sub d-only">{s.sub}</span></span>
              <img className="tx-thumb" src={s.img} alt="" loading="lazy" />
            </button>
            <div className="tx-st-body" id={`tx-st-${i}`} onClick={(e) => { if (isDesk() && !(e.target as HTMLElement).closest("a, button")) go(i, true); }}><div className="tx-st-in">
              {s.you && <div className="tx-you"><img src="/img/canvas/qr.svg" alt="" /><span>Mã {code}<b>Lần quét thứ <ScanCount /></b></span></div>}
              <div className={`ph tx-st-ph${s.you ? " m-blk" : ""}`}><img src={s.img} alt={s.alt} loading="lazy" /><span className="note-demo m-only">Ảnh minh hoạ</span><span className="tx-here"><Grain />Hạt gạo đang ở đây</span></div>
              <b className="tx-st-t">{s.title}</b>
              <p className="tx-st-p">{s.text}</p>
              <div className={`tx-st-kv${s.you ? " m-blk" : ""}`}>{s.kv.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
              <div className="tx-st-nav">
                {i > 0 && <button className="icon-btn" type="button" aria-label="Chặng trước" onClick={() => go(i - 1, true)}><TIcon name="up" size={18} sw={2.2} /></button>}
                {i < last ? <button className="btn btn-green btn-sm" type="button" onClick={() => go(i + 1, true)}>Chặng tiếp: {all[i + 1].side}<TIcon name="down" size={16} sw={2.2} /></button> : <Link className="btn btn-yellow btn-sm" href="/lien-he">Báo mã bị quét bất thường</Link>}
              </div>
            </div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useToast } from "@/components/shell/toast";

const svg = (inner: ReactNode) => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{inner}</svg>;
const FB = svg(<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z" />);
const ZALO = svg(<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.6-5A8.4 8.4 0 1 1 21 11.5z" />);
const LINK = svg(<><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>);

/** Nút chia sẻ bài. Facebook mở khung chia sẻ; Zalo không có link chia sẻ web nên chép link để dán. */
export function Share({ url, side }: { url: string; side?: boolean }) {
  const toast = useToast();
  const [ok, setOk] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (msg: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast(msg);
      return true;
    } catch {
      toast(`Chép liên kết này để chia sẻ: ${url}`);
      return false;
    }
  };
  const cls = side ? "ct-sbtn" : "ct-chipbtn";
  const buttons = (
    <>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Chia sẻ lên Facebook"><span style={{ color: "#1877F2" }}>{FB}</span><span className="lb">Facebook</span></a>
      <button type="button" className={cls} aria-label="Chia sẻ qua Zalo" onClick={() => copy("Đã chép link, dán vào Zalo để chia sẻ")}><span style={{ color: "#0068FF" }}>{ZALO}</span><span className="lb">Zalo</span></button>
      <button type="button" className={`${cls}${ok ? " ok" : ""}`} aria-label="Sao chép liên kết" onClick={async () => {
        if (!(await copy("Đã chép liên kết bài viết"))) return;
        setOk(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOk(false), 2400);
      }}>{LINK}<span className="lb">Sao chép link</span></button>
    </>
  );
  return side
    ? <div className="ct-share-side d-only" aria-label="Chia sẻ"><span>Chia sẻ</span>{buttons}{ok && <span className="ct-copied">Đã chép</span>}</div>
    : <div className="ct-share-row m-only"><span>Chia sẻ</span>{buttons}</div>;
}

/** Vạch xanh trên đỉnh màn cho biết đã đọc tới đâu. */
export function ReadProgress({ target }: { target: string }) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById(target);
      if (!el || !bar.current) return;
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.4 - r.top) / Math.max(r.height - innerHeight * 0.6, 1)));
      bar.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [target]);
  return <div className="ct-progress" aria-hidden="true"><i ref={bar} /></div>;
}

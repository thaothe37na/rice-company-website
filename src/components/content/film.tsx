"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/icon";

type Info = { id: string; title: string; sub: string };

/** Khung bấm xem phim và hộp phim YouTube. `autoOpen` khi vào bằng /gioi-thieu?phim=1. */
export default function Film({ img, autoOpen, ...info }: Info & { img: string; autoOpen: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (autoOpen) setOpen(true); }, [autoOpen]);
  const close = useCallback(() => {
    setOpen(false);
    if (autoOpen) router.replace("/gioi-thieu", { scroll: false });
    opener.current?.focus({ preventScroll: true });
  }, [autoOpen, router]);
  return (
    <>
      <button ref={opener} className="ct-film" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <img src={img} alt="" loading="lazy" />
        <span className="tx"><span><b>{info.title}</b><span>{info.sub}</span></span><span className="play" aria-hidden="true"><Icon name="play" size={30} /></span></span>
        <span className="sr">Xem phim giới thiệu</span>
      </button>
      {open && createPortal(<FilmDialog {...info} close={close} />, document.body)}
    </>
  );
}

function FilmDialog({ id, title, sub, close }: Info & { close: () => void }) {
  const [on, setOn] = useState(false);
  const x = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setOn(true));
    x.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [close]);
  return (
    <div className={`ct-film-modal${on ? " on" : ""}`} role="dialog" aria-modal="true" aria-labelledby="ct-film-t">
      <button className="ct-film-scrim" type="button" onClick={close} aria-label="Đóng phim" tabIndex={-1} />
      <div className="ct-film-box">
        <div className="ct-film-top"><span><b id="ct-film-t">{title}</b><span>{sub}</span></span>
          <button ref={x} className="icon-btn ct-film-x" type="button" onClick={close} aria-label="Đóng phim"><Icon name="close" size={18} /></button></div>
        <div className="ct-player ct-player-yt">
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      </div>
      {/* giữ phím Tab trong hộp phim */}
      <span tabIndex={0} onFocus={() => x.current?.focus()} />
    </div>
  );
}

"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import { useLead } from "@/components/forms/use-lead";
import { validPhone } from "@/lib/catalog";
import type { Popup } from "@/lib/types";

export type PopupPromo = { title: string; text: string; img: string; alt: string; tag: string; dates: string; apply: string; offer: string };
type Kind = "lead" | "km";
const Ctx = createContext<(kind?: Kind) => void>(() => {});
export const usePopup = () => useContext(Ctx);

const WHO = ["Gia đình", "Cửa hàng, đại lý", "Bếp ăn, nhà hàng"];
const KEY = "ls-popup";

function LeadForm({ conf, promo, close }: { conf: Popup; promo: PopupPromo | null; close: () => void }) {
  const { busy, send, checkConsent, consentBox } = useLead("popup");
  const [who, setWho] = useState(0);
  const [bad, setBad] = useState(false);
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="pop-done" role="status">
        <div className="ok"><Icon name="check" size={32} sw={3} /></div>
        <h2 className="h-display" style={{ margin: "16px 0 6px", fontSize: 27 }}>Đã nhận thông tin</h2>
        <p className="muted" style={{ marginBottom: 22 }}>Lam Sơn sẽ nhắn Zalo cho bạn trong giờ hành chính.</p>
        <button className="btn btn-soft" type="button" onClick={close}>Tiếp tục xem gạo</button>
      </div>
    );
  return (
    <>
      <div className="pop-pic">
        <img src={promo?.img || "/img/hero-dong-vang-2.jpg"} alt={promo?.alt || "Cánh đồng lúa chín vụ mùa"} />
        {promo?.tag && <span className="badge">{promo.tag}</span>}
        <span className="cap"><b>{promo?.title || "Gạo mới từ đồng Thái Bình, Hưng Yên"}</b><span>Xay xát tại nhà máy Đông Hưng</span></span>
      </div>
      <div className="pop-body">
        <h2 id="pop-title">{conf.title}</h2>
        <p className="muted" style={{ marginTop: 10, fontSize: 15 }}>{conf.desc}</p>
        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const phone = String(f.get("phone"));
            const ok = validPhone(phone);
            setBad(!ok);
            if (!ok) return void e.currentTarget.querySelector<HTMLInputElement>("[name=phone]")?.focus();
            if (!checkConsent()) return;
            if (await send({ name: String(f.get("name")), phone, type: WHO[who] })) setDone(true);
          }}
        >
          <label className="field">Họ tên<input className="input" name="name" placeholder="Nguyễn Văn A" autoComplete="name" maxLength={80} /></label>
          <label className="field">
            Số điện thoại (Zalo)
            <input className={`input${bad ? " err" : ""}`} name="phone" inputMode="tel" placeholder="09xx xxx xxx" autoComplete="tel" maxLength={20} aria-invalid={bad} onChange={() => setBad(false)} />
            {bad && <span className="err-msg">Nhập số điện thoại 10 số để Lam Sơn nhắn Zalo cho bạn.</span>}
          </label>
          <div className="full">
            <span className="field" id="pop-who-l">Bạn mua gạo cho</span>
            <div className="pop-who" role="radiogroup" aria-labelledby="pop-who-l">
              {WHO.map((w, i) => <button key={w} type="button" role="radio" aria-checked={i === who} onClick={() => setWho(i)}>{w}</button>)}
            </div>
          </div>
          {consentBox}
          <button className="btn btn-green full" type="submit" style={{ marginTop: 6 }} disabled={busy}>{busy ? "Đang gửi…" : conf.mode === "lead" ? conf.cta : "Nhận ưu đãi"}</button>
        </form>
        <span className="pop-lock"><Icon name="lock" size={15} />Thông tin chỉ dùng để Lam Sơn liên hệ tư vấn. Không gửi tin rác.</span>
      </div>
    </>
  );
}

function PromoNotice({ conf, promo, close }: { conf: Popup; promo: PopupPromo; close: () => void }) {
  return (
    <>
      <div className="pop-pic">
        <img src={promo.img} alt={promo.alt} />
        {promo.dates && <span className="badge">{promo.dates}</span>}
        <span className="cap"><b>{promo.tag || promo.title}</b><span>{promo.apply}</span></span>
      </div>
      <div className="pop-body">
        <h2 id="pop-title">{promo.title}</h2>
        <p className="muted" style={{ marginTop: 10, fontSize: 15 }}>{promo.text}</p>
        {promo.offer && <p style={{ marginTop: 8, fontSize: 15, fontWeight: 600 }}>{promo.offer}</p>}
        <Link className="btn btn-yellow btn-block" style={{ marginTop: 22 }} href="/khuyen-mai" onClick={close}>{conf.mode === "promo" ? conf.cta : "Xem chương trình"}</Link>
        <button className="btn btn-block" type="button" style={{ background: "none", color: "var(--muted)", fontWeight: 500, fontSize: 14 }} onClick={close}>Để sau</button>
      </div>
    </>
  );
}

/** Popup ưu đãi + thẻ ưu đãi trượt ra ở góc. Không tự hiện ở trang truy xuất. */
export default function PopupProvider({ conf, promo, children }: { conf: Popup; promo: PopupPromo | null; children: ReactNode }) {
  const path = usePathname();
  const [kind, setKind] = useState<Kind | null>(null);
  const [round, setRound] = useState(0);
  const [offer, setOffer] = useState(false);
  const last = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const open = useCallback((k: Kind = "lead") => {
    last.current = document.activeElement as HTMLElement | null;
    setKind(k);
    setRound((r) => r + 1);
  }, []);
  const close = useCallback(() => {
    setKind(null);
    last.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!kind) return;
    box.current?.querySelector<HTMLElement>(".x")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box.current) return;
      const els = [...box.current.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input:not([tabindex='-1'])")];
      const edge = e.shiftKey ? els[0] : els[els.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? els[els.length - 1] : els[0])?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [kind, close]);

  // Tự mời: theo thời gian thì mở popup, theo cuộn thì trượt thẻ nhỏ ở góc, không chặn màn hình
  useEffect(() => {
    // nhân viên bấm "Xem bản đã lưu" trong Quản trị
    if (new URLSearchParams(window.location.search).has("xem-popup")) {
      window.history.replaceState(null, "", path);
      return open(conf.mode === "promo" && promo ? "km" : "lead");
    }
    if (!conf.on || path.startsWith("/truy-xuat") || path.startsWith("/chinh-sach")) return;
    const seen = () => {
      try {
        const v = conf.freq === "day" ? localStorage.getItem(KEY) : sessionStorage.getItem(KEY);
        return conf.freq === "day" ? v === new Date().toDateString() : !!v;
      } catch {
        return true;
      }
    };
    const mark = () => {
      try {
        if (conf.freq === "day") localStorage.setItem(KEY, new Date().toDateString());
        else sessionStorage.setItem(KEY, "1");
      } catch {}
    };
    if (seen()) return;
    if (conf.delay !== "scroll") {
      const t = setTimeout(() => {
        if (seen()) return;
        mark();
        open(conf.mode === "promo" && promo ? "km" : "lead");
      }, Number(conf.delay));
      return () => clearTimeout(t);
    }
    const onScroll = () => {
      if (window.scrollY <= (document.documentElement.scrollHeight - window.innerHeight) * 0.45) return;
      window.removeEventListener("scroll", onScroll);
      if (seen()) return;
      mark();
      setOffer(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [conf, path, promo, open]);

  return (
    <Ctx.Provider value={open}>
      {children}
      <div className={`modal${kind ? " on" : ""}`} aria-hidden={!kind}>
        <button className="scrim" type="button" tabIndex={-1} aria-label="Đóng" onClick={close} />
        <div className="box" role="dialog" aria-modal="true" aria-labelledby="pop-title" ref={box}>
          {kind && (
            <>
              <button className="icon-btn x" type="button" aria-label="Đóng" onClick={close}><Icon name="close" size={18} /></button>
              {kind === "km" && promo ? <PromoNotice conf={conf} promo={promo} close={close} /> : <LeadForm key={round} conf={conf} promo={promo} close={close} />}
            </>
          )}
        </div>
      </div>
      {offer && !kind && (
        <aside className="hb-offer on" aria-label="Ưu đãi">
          <button className="icon-btn x" type="button" aria-label="Đóng" onClick={() => setOffer(false)}><Icon name="close" size={16} /></button>
          <img src={promo?.img || "/img/hero-dong-vang-2.jpg"} alt="" />
          <span>
            <small>{promo?.tag || "Lam Sơn Thái Bình"}</small>
            <b>{promo?.title || conf.title}</b>
            <button className="btn btn-green btn-sm" type="button" onClick={() => { setOffer(false); open(conf.mode === "promo" && promo ? "km" : "lead"); }}>{conf.cta}</button>
          </span>
        </aside>
      )}
    </Ctx.Provider>
  );
}

/** Nút mở popup, dùng trong trang server. */
export function PopupButton({ kind = "lead", className, children }: { kind?: Kind; className: string; children: ReactNode }) {
  const open = usePopup();
  return <button className={className} type="button" onClick={() => open(kind)}>{children}</button>;
}

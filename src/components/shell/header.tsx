"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Icon from "@/components/ui/icon";
import { LINE_LIST, LINES, chipName, packsText, telHref } from "@/lib/catalog";
import type { LineId } from "@/lib/types";

export type MenuProduct = { slug: string; name: string; line: LineId; packs: string[]; img: string; alt: string };

const NAV = [
  ["/gioi-thieu", "Về chúng tôi"],
  ["/dai-ly", "Đại lý"],
  ["/khuyen-mai", "Khuyến mãi"],
  ["/tin-tuc", "Tin tức"],
  ["/lien-he", "Liên hệ"],
] as const;

/** "Đài thơm (chuyển đổi hữu cơ)" -> ["Đài thơm", "chuyển đổi hữu cơ"], để phần trong ngoặc hiện thành nhãn nhỏ */
const splitName = (s: string) => {
  const m = s.match(/^(.+?)\s*\((.+)\)$/);
  return m ? [m[1], m[2]] : [s];
};

export default function Header({ products, hotline }: { products: MenuProduct[]; hotline: string }) {
  const path = usePathname();
  const line = useSearchParams().get("dong");
  const [drawer, setDrawer] = useState(false);
  const [mega, setMega] = useState(false);
  const [megaTop, setMegaTop] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const hd = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  // chuyển trang thì đóng menu
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setDrawer(false);
    setMega(false);
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!drawer && !mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDrawer(false);
      setMega(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer, mega]);
  useEffect(() => {
    if (!drawer) return;
    const back = menuBtn.current;
    closeBtn.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      back?.focus();
    };
  }, [drawer]);

  const groups = LINE_LIST.map((L) => ({ L, items: products.filter((p) => p.line === L.id) })).filter((g) => g.items.length);
  const slug = path.startsWith("/san-pham") ? (path.split("/")[2] ?? "") : null;
  const on = (href: string) => path === href || path.startsWith(`${href}/`);
  const nav = NAV.map(([h, t]) => <Link key={h} href={h} className={on(h) ? "on" : undefined} aria-current={on(h) ? "page" : undefined}>{t}</Link>);
  const toggleMega = () => {
    setMegaTop(hd.current?.getBoundingClientRect().bottom ?? 0);
    setMega((v) => !v);
  };
  const close = () => {
    setDrawer(false);
    setMega(false);
  };

  return (
    <div id="shell-top">
      <header className={`hd${scrolled ? " scrolled" : ""}`} id="hd" ref={hd}>
        <div className="hd-util"><div className="in">
          <span className="muted">Gạo đồng bằng Bắc Bộ · mỗi bao một mã truy xuất</span>
          <nav aria-label="Thông tin">{nav}<a className="hot" href={telHref(hotline)}><Icon name="phone" size={14} />{hotline}</a></nav>
        </div></div>
        <div className="hd-row">
          <Link className="brand" href="/"><img src="/img/logo.png" alt="Logo Lam Sơn Thái Bình" /><b>Lam Sơn Thái Bình</b></Link>
          <nav className="hd-inline" aria-label="Sản phẩm gạo">
            <button className="all-d" type="button" aria-expanded={mega} aria-controls="mega" onClick={toggleMega}>
              <Icon name="grid" size={17} />Tất cả gạo<span className="chev"><Icon name="chevDown" size={14} sw={2.4} /></span>
            </button>
            {groups.map(({ L, items }) => (
              <span className="hd-grp" key={L.id}>
                {items.map((p) => {
                  const [name, tag] = splitName(chipName(p));
                  return (
                    <Link key={p.slug} className={`chip${slug === p.slug ? " on" : ""}`} href={`/san-pham/${p.slug}`} aria-current={slug === p.slug ? "page" : undefined}>
                      {name}{tag && <small>{tag}</small>}
                    </Link>
                  );
                })}
              </span>
            ))}
          </nav>
          <span className="hd-right" style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
            <Link className="icon-btn" href="/tim-kiem" aria-label="Tìm kiếm"><Icon name="search" size={19} /></Link>
            <Link className="btn btn-yellow hd-cta" href="/truy-xuat"><Icon name="qr" size={17} sw={2.2} />Truy xuất</Link>
            <button className="icon-btn hd-menu" type="button" ref={menuBtn} aria-label="Mở menu" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(true)}><Icon name="menu" size={19} /></button>
          </span>
        </div>
        <nav className="hd-prod" aria-label="Sản phẩm gạo"><div className="chips">
          <Link className={`chip all-m${slug === "" && !line ? " on" : ""}`} href="/san-pham">Tất cả gạo</Link>
          <span className="sep" aria-hidden="true" />
          {products.map((p) => (
            <Link key={p.slug} className={`chip${slug === p.slug ? " on" : ""}`} href={`/san-pham/${p.slug}`}>
              <span className="dot" style={{ background: LINES[p.line].dot }} />{chipName(p)}
            </Link>
          ))}
        </div></nav>
      </header>

      <div className={`drawer${drawer ? " on" : ""}`} id="drawer" aria-hidden={!drawer} inert={!drawer}>
        <button className="scrim" type="button" tabIndex={-1} aria-label="Đóng menu" onClick={close} />
        <nav aria-label="Menu">
          <div className="top">
            <Link className="brand" href="/" style={{ flex: "none" }} onClick={close}><img src="/img/logo.png" alt="" style={{ width: 32, height: 32 }} /><b style={{ fontSize: 16 }}>Lam Sơn Thái Bình</b></Link>
            <button className="icon-btn" type="button" ref={closeBtn} aria-label="Đóng" onClick={close}><Icon name="close" size={18} /></button>
          </div>
          <div className="body">
            <div className="sec-head" style={{ marginTop: 10 }}><b className="h-display" style={{ fontSize: 24 }}>Gạo Lam Sơn</b><Link className="link" href="/san-pham" onClick={close}>Xem tất cả</Link></div>
            {groups.map(({ L, items }) => (
              <div className="grp" key={L.id}>
                <span className="grp-name" style={{ color: L.color }}><span className="dot" style={{ background: L.dot }} />{L.group}{L.id === "cao-cap" && " · chuyển đổi hữu cơ"}</span>
                {items.map((p) => (
                  <Link className="item" key={p.slug} href={`/san-pham/${p.slug}`} onClick={close}>
                    <img src={p.img} alt="" loading="lazy" />
                    <span style={{ flex: 1, minWidth: 0 }}><b>{p.name}</b><small>{packsText(p.packs)}</small></span>
                    <span style={{ color: "var(--muted)" }}><Icon name="chevRight" size={16} /></span>
                  </Link>
                ))}
              </div>
            ))}
            <div className="links">
              {NAV.map(([h, t]) => <Link key={h} href={h} onClick={close}>{h === "/dai-ly" ? "Hệ thống đại lý" : t}</Link>)}
              <Link href="/tim-kiem" onClick={close}>Tìm kiếm</Link>
            </div>
          </div>
          <div className="foot">
            <Link className="btn btn-yellow" style={{ flex: 1, fontSize: 14 }} href="/truy-xuat" onClick={close}><Icon name="qr" size={17} sw={2.2} />Truy xuất nguồn gốc</Link>
            <a className="icon-btn" style={{ width: 48, height: 48, background: "var(--green-fill)", color: "#fff" }} href={telHref(hotline)} aria-label={`Gọi ${hotline}`}><Icon name="phone" size={19} /></a>
          </div>
        </nav>
      </div>

      <div className={`mega${mega ? " on" : ""}`} id="mega" aria-hidden={!mega} inert={!mega} style={mega ? { top: megaTop } : undefined}>
        <button className="scrim" type="button" tabIndex={-1} aria-label="Đóng menu gạo" onClick={close} />
        <div className="panel" role="region" aria-label="Tất cả gạo">
          <div className="grid">
            {groups.map(({ L, items }) => (
              <div key={L.id}>
                <b className="g-name"><span className="dot" style={{ width: 9, height: 9, background: L.dot }} />{L.group}</b><span className="g-note">{L.note}</span>
                <div className="list">
                  {items.map((p) => (
                    <Link className="it" key={p.slug} href={`/san-pham/${p.slug}`} onClick={close}>
                      <img src={p.img} alt={p.alt} loading="lazy" />
                      <span style={{ minWidth: 0 }}><b>{p.name}</b><small>{packsText(p.packs)}</small></span>
                      <span style={{ color: "var(--muted)" }}><Icon name="chevRight" size={18} /></span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link className="promo" href="/san-pham" onClick={close}>
              <img src="/img/bong-lua-vang.jpg" alt="Bông lúa chín vàng" loading="lazy" />
              <b>{products.length} loại gạo, {groups.length} dòng sản phẩm, một nhà máy</b>
              <span className="btn btn-yellow" style={{ alignSelf: "flex-start", marginTop: 16, minHeight: 46, fontSize: 15 }}>Xem tất cả sản phẩm<Icon name="arrow" size={16} sw={2.2} /></span>
            </Link>
          </div>
          <div className="bar">
            <span className="muted">Chưa biết chọn loại nào?</span><Link href="/san-pham#so-sanh" onClick={close}>So sánh nhanh {products.length} loại gạo</Link><Link href="/truy-xuat" onClick={close}>Tra mã truy xuất trên bao</Link>
            <Link className="btn btn-soft" style={{ marginLeft: "auto", minHeight: 44, fontSize: 15 }} href="/lien-he" onClick={close}>Nhận báo giá sỉ</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

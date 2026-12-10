"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { leaveOk } from "@/components/admin/hooks";
import Ic, { type AdIconName } from "@/components/admin/icon";
import { useToast } from "@/components/shell/toast";

const NAV: [string, string, AdIconName][] = [
  ["tong-quan", "Tổng quan", "home"], ["slide", "Slide trang chủ", "image"], ["popup", "Popup", "popup"], ["khuyen-mai", "Khuyến mãi", "tag"], ["san-pham", "Sản phẩm", "box"],
  ["qr", "Mã truy xuất", "qr"], ["dai-ly", "Đại lý", "pin"], ["tin-tuc", "Tin tức", "doc"], ["lien-he", "Liên hệ và báo giá", "chat"], ["cai-dat", "Cài đặt chung", "gear"],
];

export default function Shell({ user, children }: { user: string; children: ReactNode }) {
  const key = usePathname().split("/")[2] ?? "";
  const router = useRouter();
  const toast = useToast();
  const [menu, setMenu] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const x = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    const t = setTimeout(() => x.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      burger.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menu]);

  async function logout() {
    if (!leaveOk()) return;
    const res = await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    if (!res?.ok) return toast("Chưa đăng xuất được. Kiểm tra mạng rồi thử lại");
    toast("Đã đăng xuất");
    router.replace("/quan-tri");
    router.refresh();
  }

  return (
    <div className={`ad${menu ? " menu-on" : ""}`} id="ad">
      <header className="ad-top">
        <button type="button" className="ad-burger" aria-label="Mở menu quản trị" aria-expanded={menu} aria-controls="ad-side" ref={burger} onClick={() => setMenu(true)}><Ic n="menu" s={20} w={2} /></button>
        <Link className="ad-top-brand" href="/quan-tri/tong-quan"><img src="/img/logo.png" alt="Logo Lam Sơn Thái Bình" /><span><b>Quản trị</b><small>{NAV.find((n) => n[0] === key)?.[1] ?? "Quản trị"}</small></span></Link>
        <a className="ad-top-web" href="/" target="_blank"><Ic n="ext" s={16} />Xem website</a>
      </header>
      <button type="button" className="ad-scrim" aria-label="Đóng menu" tabIndex={-1} onClick={() => setMenu(false)} />
      <aside className="ad-side" id="ad-side" aria-label="Menu quản trị">
        <div className="ad-side-head">
          <Link className="ad-brand" href="/quan-tri/tong-quan" onClick={() => setMenu(false)}><img src="/img/logo.png" alt="Logo Lam Sơn Thái Bình" /><span><b>Lam Sơn Thái Bình</b><small>Quản trị website</small></span></Link>
          <button type="button" className="ad-x" aria-label="Đóng menu" ref={x} onClick={() => setMenu(false)}><Ic n="close" s={18} /></button>
        </div>
        <nav className="ad-nav" aria-label="Mục quản trị">
          {NAV.map(([k, t, i]) => <Link key={k} href={`/quan-tri/${k}`} aria-current={k === key ? "page" : undefined} onClick={() => setMenu(false)}><Ic n={i} />{t}</Link>)}
        </nav>
        <div className="ad-side-foot">
          <a className="ad-web" href="/" target="_blank"><Ic n="ext" />Xem website</a>
          <div className="ad-user">
            <span className="ad-av">LS</span>
            <span className="ad-user-tx"><b>Phòng kinh doanh</b><span>{user}</span></span>
            <button type="button" className="ad-out" aria-label="Đăng xuất" title="Đăng xuất" onClick={logout}><Ic n="logout" /></button>
          </div>
        </div>
      </aside>
      <div className="ad-main" id="ad-main">{children}</div>
    </div>
  );
}

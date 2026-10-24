"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FileText, KeyRound, LayoutDashboard, LogOut, Menu, MessageSquareText, Newspaper, Package, Settings2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/noi-dung", label: "Nội dung trang", icon: FileText },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: Package },
  { href: "/admin/tin-tuc", label: "Tin tức", icon: Newspaper },
  { href: "/admin/lien-he", label: "Yêu cầu tư vấn", icon: MessageSquareText },
  { href: "/admin/cai-dat", label: "Thông tin & liên hệ", icon: Settings2 },
  { href: "/admin/tai-khoan", label: "Tài khoản & bảo mật", icon: KeyRound },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const current = NAV.find((n) => n.href === pathname)?.label ?? "Quản trị";

  async function logout() {
    setBusy(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-bg text-ink">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-brand text-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold text-[#2A2107]">
            <Package className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-bold">Quản trị website</p>
            <p className="text-[11px] text-white/60">Lam Sơn Thái Bình</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-white/10 text-gold" : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Settings2 className="h-4 w-4" /> Xem website
          </Link>
          <button
            onClick={logout}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-white/10 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-surface px-4 lg:px-6">
          <button
            onClick={() => setOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line lg:hidden"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="flex-1 text-[15px] font-semibold text-ink">{current}</h1>
          <span className="hidden text-[13px] text-muted sm:block">Lam Sơn Thái Bình · LATEXCO</span>
        </header>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

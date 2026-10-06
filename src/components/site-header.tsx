"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { nav, site } from "@/content/site";
import type { Settings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export default function SiteHeader({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-6 px-5 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt={site.brand} width={44} height={43} className="h-11 w-11 object-contain" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[15px] font-semibold tracking-tight text-brand md:text-base">
              {settings.brandName}
            </span>
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {settings.brandTagline}
            </span>
          </span>
        </Link>

        <nav aria-label="Chính" className="hidden items-center gap-7 lg:flex">
          {nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-sm transition-colors hover:text-brand",
                  active ? "font-semibold text-brand" : "font-medium text-ink/80",
                )}
              >
                {item.label}
                <span
                  aria-hidden
                  className={cn(
                    "absolute -bottom-1 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-brand transition-opacity duration-200",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={settings.phoneHref}
            className="hidden items-center gap-2 rounded-full border border-brand/25 px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white sm:inline-flex"
          >
            <Phone className="h-4 w-4" /> {settings.phone}
          </a>
          <Link
            href="/lien-he"
            className="hidden rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-brand700 md:inline-flex"
          >
            Nhận báo giá gạo sỉ
          </Link>
          <button
            type="button"
            aria-label="Mở menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-brand lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-bg lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-[1280px] flex-col px-5 py-3">
            {nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b border-line/60 py-3 text-[15px]",
                    active ? "font-semibold text-brand" : "font-medium text-ink/80",
                  )}
                >
                  {item.label}
                  {active && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />}
                </Link>
              );
            })}
            <Link
              href="/lien-he"
              onClick={() => setOpen(false)}
              className="mt-4 rounded-full bg-brand px-5 py-3 text-center text-sm font-semibold text-white"
            >
              Nhận báo giá gạo sỉ
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

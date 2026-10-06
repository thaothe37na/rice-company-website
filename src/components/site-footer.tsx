import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { nav, site } from "@/content/site";
import type { Settings } from "@/lib/settings";

export default function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="border-t border-line bg-surface2/50">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt={site.brand} width={48} height={47} className="h-12 w-12 object-contain" />
            <div>
              <p className="font-display text-lg font-semibold text-brand">{settings.brandName}</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                {settings.brandTagline}
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-[40ch] text-[14px] text-muted">
            {site.legalNameFull} ({site.latin}). 30 năm xay xát, đánh bóng gạo và sản xuất bột thô.
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink">Liên kết</p>
          <ul className="mt-4 space-y-2 text-[14px] text-muted">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink">Liên hệ</p>
          <ul className="mt-4 space-y-3 text-[14px] text-muted">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-brand" /> {settings.address}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <a href={settings.phoneHref} className="hover:text-brand">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <a href={`mailto:${settings.email}`} className="hover:text-brand">
                {settings.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-5 py-5 text-[12px] text-muted md:px-8">
          <span>
            MST {settings.taxId} · {site.legalName}
          </span>
          <span className="flex items-center gap-3">
            <Link href="/admin" rel="nofollow" className="transition-colors hover:text-brand">
              Quản trị
            </Link>
            <span>© {new Date().getFullYear()} {site.brand}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

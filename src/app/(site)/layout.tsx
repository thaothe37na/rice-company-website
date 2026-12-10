import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Analytics from "@/components/analytics";
import AnalyticsEvents from "@/components/analytics-events";
import JsonLd from "@/components/json-ld";
import Footer from "@/components/shell/footer";
import Float from "@/components/shell/float";
import Motion from "@/components/shell/motion";
import Header from "@/components/shell/header";
import PopupProvider, { type PopupPromo } from "@/components/shell/popup";
import Icon from "@/components/ui/icon";
import { promoDates, promoStatus, telHref, todayVN, zaloHref } from "@/lib/catalog";
import { publicProducts, publicPromos, readSettings } from "@/lib/data";
import { BRAND, SITE_URL } from "@/lib/site";

// Nội dung nằm trên volume của server nên luôn đọc lúc có người xem, không dựng sẵn lúc build
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { tracking } = await readSettings();
  return tracking.gsc ? { verification: { google: tracking.gsc } } : {};
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [products, promos, settings] = await Promise.all([publicProducts(), publicPromos(), readSettings()]);
  const C = settings.contact;
  const today = todayVN();
  const f = promos.find((p) => p.featured && promoStatus(p, today) !== "ended");
  const promo: PopupPromo | null = f ? { title: f.title, text: f.text, img: f.img, alt: f.alt, tag: f.tag, dates: promoDates(f), apply: f.apply, offer: f.offer } : null;
  const menu = products.filter((p) => !p.offMenu).map((p) => ({ slug: p.slug, name: p.name, line: p.line, packs: p.packs, img: p.images[0]?.src ?? "", alt: p.images[0]?.alt ?? p.name }));
  return (
    <PopupProvider conf={settings.popup} promo={promo}>
      <a className="sr" href="#view">Bỏ qua tới nội dung</a>
      <Suspense><Header products={menu} hotline={C.hotline} /></Suspense>
      <main id="view" tabIndex={-1}>{children}</main>
      <Footer contact={C} products={products} />
      <Float>
        <a className="zalo" href={zaloHref(C)} target="_blank" rel="noopener noreferrer" aria-label="Chat Zalo">Zalo</a>
        <a className="call" href={telHref(C.hotline)} aria-label={`Gọi ${C.hotline}`}><Icon name="phone" size={19} /></a>
      </Float>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: C.company, alternateName: BRAND, url: SITE_URL, logo: `${SITE_URL}/img/logo.png`, telephone: C.hotline, email: C.email, taxID: C.tax, address: { "@type": "PostalAddress", streetAddress: C.address, addressCountry: "VN" }, sameAs: [C.facebook, C.youtube].filter(Boolean) }} />
      <Analytics gaId={settings.tracking.ga4} pixelId={settings.tracking.pixel} />
      <Motion />
      <AnalyticsEvents />
    </PopupProvider>
  );
}

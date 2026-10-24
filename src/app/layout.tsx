import type { Metadata } from "next";
import { Be_Vietnam_Pro, Fraunces } from "next/font/google";
import "./globals.css";
import Chrome from "@/components/chrome";
import Reveal from "@/components/reveal";
import JsonLd from "@/components/json-ld";
import Analytics from "@/components/analytics";
import AnalyticsEvents from "@/components/analytics-events";
import { site } from "@/content/site";
import { normalizeGaId, normalizeGsc, normalizePixelId, readSettings } from "@/lib/settings";

const fraunces = Fraunces({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-fraunces",
});

const bvp = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-bvp",
});

const baseMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Gạo Lam Sơn Thái Bình — Gạo sạch từ đại điền, truy xuất tới từng bao",
  description:
    "Công ty cổ phần Lam Sơn Thái Bình (LATEXCO) — 30 năm xay xát, đánh bóng gạo và sản xuất bột thô. Gạo cao cấp chuyển đổi hữu cơ, gạo bếp ăn, gạo làm hàng. Truy xuất nguồn gốc bằng mã QR.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: site.url,
    siteName: site.brand,
    title: "Gạo Lam Sơn Thái Bình — Gạo sạch từ đại điền, truy xuất tới từng bao",
    description:
      "30 năm xay xát gạo, gạo cao cấp chuyển đổi hữu cơ (ST25, Ngọc Nương 9, Đài Thơm 8), gạo bếp ăn và gạo làm hàng. Truy xuất nguồn gốc bằng mã QR.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gạo Lam Sơn Thái Bình — Gạo sạch từ đại điền",
    description: "Gạo chuyển đổi hữu cơ, truy xuất từng bao. 30 năm cùng nhà nông.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const gscVerification = normalizeGsc((await readSettings()).gscVerification);
  return gscVerification ? { ...baseMetadata, verification: { google: gscVerification } } : baseMetadata;
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await readSettings();

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalNameFull,
    alternateName: site.latin,
    url: site.url,
    logo: `${site.url}/logo.png`,
    telephone: settings.phone,
    email: settings.email,
    taxID: settings.taxId,
    foundingDate: "1996",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Cụm công nghiệp Xuân Động, Xã Nam Đông Hưng",
      addressRegion: "Hưng Yên",
      addressCountry: "VN",
    },
  };

  return (
    <html lang="vi" className={`${fraunces.variable} ${bvp.variable}`}>
      <body>
        <JsonLd data={orgLd} />
        <Reveal />
        <Chrome settings={settings}>{children}</Chrome>
        <Analytics
          gaId={normalizeGaId(settings.gaId) ?? undefined}
          pixelId={normalizePixelId(settings.fbPixelId) ?? undefined}
        />
        <AnalyticsEvents />
      </body>
    </html>
  );
}

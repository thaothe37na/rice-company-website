import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Quicksand } from "next/font/google";
import type { ReactNode } from "react";
import ToastProvider from "@/components/shell/toast";
import { BRAND, SITE_URL } from "@/lib/site";
// Thứ tự file giữ đúng như bản thiết kế: file sau đè file trước
import "@/styles/site.css";
import "@/styles/home.css";
import "@/styles/home-b.css";
import "@/styles/products.css";
import "@/styles/trace.css";
import "@/styles/company.css";
import "@/styles/content.css";
import "@/styles/admin.css";
import "@/styles/policy.css";
import "@/styles/ver-b.css";
import "@/styles/density.css";
import "@/styles/app.css";

const quicksand = Quicksand({ subsets: ["latin", "vietnamese"], weight: ["600", "700"], display: "swap", variable: "--font-quicksand" });
const bvp = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], display: "swap", variable: "--font-bvp" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND} · Gạo đồng bằng Bắc Bộ`, template: `%s · ${BRAND}` },
  description: "Gạo Lam Sơn Thái Bình: xay xát từ lúa đồng bằng Bắc Bộ, mỗi bao có mã truy xuất nguồn gốc.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${quicksand.variable} ${bvp.variable}`}>
      <body className="ver-b">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

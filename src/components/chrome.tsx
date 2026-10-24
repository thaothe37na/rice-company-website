"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Settings } from "@/lib/settings";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import FloatingActions from "@/components/floating-actions";

/**
 * "Chrome" công khai: header + footer + nút nổi.
 * Trang /admin, /login và quên/đặt lại mật khẩu KHÔNG dùng (để admin có giao diện riêng).
 */
export default function Chrome({
  settings,
  children,
}: {
  settings: Settings;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const bare = ["/admin", "/login", "/quen-mat-khau", "/dat-lai-mat-khau"].some((p) => pathname.startsWith(p));

  if (bare) return <>{children}</>;

  return (
    <>
      <SiteHeader settings={settings} />
      {children}
      <SiteFooter settings={settings} />
      <FloatingActions settings={settings} />
    </>
  );
}

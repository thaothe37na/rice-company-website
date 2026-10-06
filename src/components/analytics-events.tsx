"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Bắt sự kiện bấm gọi / mở Zalo toàn site (không phụ thuộc từng nút). */
export default function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      const a = el?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const label = a.getAttribute("aria-label") ?? "";
      if (href.startsWith("tel:")) track("click_call", { href });
      else if (href.includes("zalo.me") || label === "Chat Zalo") track("click_zalo", { href });
      else if (href.includes("facebook.com")) track("click_facebook", { href });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}

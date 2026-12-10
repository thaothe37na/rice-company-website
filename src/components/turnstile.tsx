"use client";

import { useEffect, useRef } from "react";

/**
 * Ô captcha Cloudflare Turnstile. Chưa đặt NEXT_PUBLIC_TURNSTILE_SITE_KEY -> không hiện gì.
 * Đổi `resetKey` để lấy mã mới (mỗi mã chỉ dùng được 1 lần, ví dụ sau khi đăng nhập sai).
 */

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export const turnstileOn = !!SITE_KEY;

export default function Turnstile({
  onToken,
  resetKey = 0,
  theme = "auto",
  className,
}: {
  onToken: (token: string) => void;
  resetKey?: number;
  theme?: "light" | "dark" | "auto";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    if (!SITE_KEY) return;
    let cancelled = false;
    loadScript()
      .then((api) => {
        if (cancelled || !ref.current) return;
        widget.current = api.render(ref.current, {
          sitekey: SITE_KEY,
          theme,
          language: "vi",
          size: "flexible",
          appearance: "interaction-only", // chỉ hiện ô khi Cloudflare nghi ngờ
          callback: (t: string) => cb.current(t),
          "expired-callback": () => cb.current(""),
          "error-callback": () => cb.current(""),
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [theme]);

  useEffect(() => {
    if (resetKey && widget.current) {
      cb.current("");
      window.turnstile?.reset(widget.current);
    }
  }, [resetKey]);

  if (!SITE_KEY) return null;
  return <div ref={ref} className={className} />;
}

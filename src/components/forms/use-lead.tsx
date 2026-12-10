"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Turnstile from "@/components/turnstile";
import { track } from "@/lib/analytics";

/** Gửi form khách để lại thông tin. `send` trả về true khi đã lưu. */
export function useLead(kind: "quote" | "dealer" | "popup" | "callback") {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [needConsent, setNeedConsent] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const token = useRef("");
  const box = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  function checkConsent() {
    if (consent) return true;
    setNeedConsent(true);
    box.current?.focus();
    return false;
  }
  async function send(data: Record<string, string>): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, kind, consent, website: trap.current?.value ?? "", turnstile: token.current }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (out.ok) {
        track("generate_lead", { form: kind });
        return true;
      }
      setError(out.error ?? "Chưa gửi được. Thử lại giúp Lam Sơn nhé.");
    } catch {
      setError("Mất kết nối mạng. Kiểm tra mạng rồi bấm gửi lại.");
    } finally {
      setBusy(false);
      setResetKey((k) => k + 1); // mỗi mã captcha chỉ dùng được một lần
    }
    return false;
  }

  /** Ô đồng ý, ô bẫy bot, captcha và lỗi từ máy chủ. Đặt ngay trước nút gửi. */
  const consentBox = (
    <>
      <div className={`consent full${needConsent ? " bad" : ""}`}>
        <label>
          <input ref={box} type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (e.target.checked) setNeedConsent(false); }} />
          <span>Tôi đồng ý để Lam Sơn liên hệ tư vấn theo <Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link>.</span>
        </label>
        {needConsent && <span className="err-msg">Đánh dấu ô này để Lam Sơn được phép liên hệ với bạn.</span>}
        {error && <span className="err-msg" role="alert">{error}</span>}
        <Turnstile onToken={(t) => { token.current = t; }} resetKey={resetKey} theme="light" />
      </div>
      <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr" />
    </>
  );
  return { busy, error, send, checkConsent, consentBox };
}

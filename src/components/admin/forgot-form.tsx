"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Turnstile, { turnstileOn } from "@/components/turnstile";
import { AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK } from "@/components/admin/auth-card";

export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (turnstileOn && !captcha) {
      setError("Vui lòng chờ xác minh captcha.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, turnstile: captcha }),
    });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) setDone(d.message ?? "Đã gửi.");
    else {
      setError(d.error ?? "Có lỗi, vui lòng thử lại.");
      setCaptchaReset((n) => n + 1);
    }
  }

  if (done) {
    return (
      <>
        <p className="text-sm leading-relaxed text-white/80">{done}</p>
        <p className="mt-3 text-sm text-white/60">Không thấy email? Kiểm tra thêm mục Spam / Quảng cáo.</p>
        <Link href="/login" className={AUTH_LINK}>
          ← Quay lại đăng nhập
        </Link>
      </>
    );
  }

  return (
    <form onSubmit={submit}>
      <p className="mb-4 text-sm text-white/70">
        Nhập email khôi phục của tài khoản quản trị, hệ thống sẽ gửi link đặt mật khẩu mới.
      </p>
      <label className={AUTH_LABEL} htmlFor="email">
        Email
      </label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={AUTH_INPUT}
        placeholder="email@congty.vn"
        autoComplete="email"
        autoFocus
        required
      />
      <Turnstile onToken={setCaptcha} resetKey={captchaReset} theme="dark" className="mt-5" />
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      <button type="submit" disabled={busy} className={AUTH_BUTTON}>
        {busy ? "Đang gửi…" : "Gửi link đặt lại"}
      </button>
      <Link href="/login" className={AUTH_LINK}>
        ← Quay lại đăng nhập
      </Link>
    </form>
  );
}

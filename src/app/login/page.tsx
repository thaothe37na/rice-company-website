"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package } from "lucide-react";
import Turnstile, { turnstileOn } from "@/components/turnstile";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (turnstileOn && !captcha) {
      setError("Vui lòng chờ xác minh captcha.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, turnstile: captcha }),
    });
    if (res.ok) {
      router.replace("/admin");
      router.refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? "Sai tên đăng nhập hoặc mật khẩu");
      setCaptchaReset((n) => n + 1);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand px-4 text-white">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-gold text-[#2A2107]">
            <Package className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-xl font-semibold">Đăng nhập quản trị</h1>
          <p className="mt-1 text-sm text-white/60">Gạo Lam Sơn Thái Bình</p>
        </div>

        <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <label className="block text-sm font-medium text-white/80" htmlFor="username">
            Tên đăng nhập
          </label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-[15px] text-white outline-none placeholder:text-white/40 focus:border-gold"
            placeholder="Tên đăng nhập"
            autoComplete="username"
            autoFocus
          />

          <label className="mt-4 block text-sm font-medium text-white/80" htmlFor="password">
            Mật khẩu
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-[15px] text-white outline-none placeholder:text-white/40 focus:border-gold"
            placeholder="Mật khẩu"
            autoComplete="current-password"
          />

          <Turnstile onToken={setCaptcha} resetKey={captchaReset} theme="dark" className="mt-5" />

          {error && <p className="mt-3 text-sm text-red-300">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full bg-gold px-5 py-3 text-[15px] font-semibold text-[#2A2107] transition-colors hover:bg-gold600 disabled:opacity-60"
          >
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>

          <Link
            href="/quen-mat-khau"
            className="mt-4 block text-center text-sm text-white/60 transition-colors hover:text-gold"
          >
            Quên mật khẩu?
          </Link>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AUTH_BUTTON, AUTH_INPUT, AUTH_LABEL, AUTH_LINK } from "@/components/admin/auth-card";

export default function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Hai mật khẩu chưa khớp nhau.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) setDone(true);
    else setError(d.error ?? "Có lỗi, vui lòng thử lại.");
  }

  if (!token) {
    return (
      <>
        <p className="text-sm text-white/80">Link không hợp lệ. Vui lòng mở đúng link trong email.</p>
        <Link href="/quen-mat-khau" className={AUTH_LINK}>
          Yêu cầu link mới
        </Link>
      </>
    );
  }

  if (done) {
    return (
      <>
        <p className="text-sm text-white/80">Đã đặt mật khẩu mới. Các thiết bị đang đăng nhập đã được đăng xuất.</p>
        <Link href="/login" className={AUTH_BUTTON + " block text-center"}>
          Đăng nhập
        </Link>
      </>
    );
  }

  return (
    <form onSubmit={submit}>
      <label className={AUTH_LABEL} htmlFor="password">
        Mật khẩu mới
      </label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={AUTH_INPUT}
        placeholder="Ít nhất 8 ký tự"
        autoComplete="new-password"
        autoFocus
        required
      />
      <label className={AUTH_LABEL + " mt-4"} htmlFor="confirm">
        Nhập lại mật khẩu mới
      </label>
      <input
        id="confirm"
        type="password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className={AUTH_INPUT}
        autoComplete="new-password"
        required
      />
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      <button type="submit" disabled={busy} className={AUTH_BUTTON}>
        {busy ? "Đang lưu…" : "Đặt mật khẩu mới"}
      </button>
      <Link href="/quen-mat-khau" className={AUTH_LINK}>
        Link hết hạn? Yêu cầu link mới
      </Link>
    </form>
  );
}

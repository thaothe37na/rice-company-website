"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Err, Field } from "@/components/admin/ui";
import type { Errs } from "@/components/admin/validate";
import { useToast } from "@/components/shell/toast";
import Turnstile, { turnstileOn } from "@/components/turnstile";

export default function LoginForm() {
  const toast = useToast();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [errs, setErrs] = useState<Errs>({});
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [tries, setTries] = useState(0);

  async function submit() {
    const d = new FormData(form.current!);
    const username = String(d.get("u")).trim();
    const password = String(d.get("p"));
    const e: Errs = {};
    if (!username) e.u = "Nhập tên đăng nhập.";
    if (!password) e.p = "Nhập mật khẩu.";
    if (!e.u && !e.p && turnstileOn && !token) e.all = "Chờ ô xác minh chạy xong rồi bấm lại.";
    setErrs(e);
    if (e.u || e.p) return form.current?.querySelector<HTMLInputElement>(`[name=${e.u ? "u" : "p"}]`)?.focus();
    if (e.all) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password, turnstile: token }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        toast(`Xin chào, ${username}`);
        router.replace("/quan-tri/tong-quan");
        router.refresh();
        return; // giữ nút khoá tới khi sang trang
      }
      setErrs({ all: data.error || "Chưa đăng nhập được. Thử lại sau ít phút." });
    } catch {
      setErrs({ all: "Mất kết nối. Kiểm tra mạng rồi thử lại." });
    }
    setTries((n) => n + 1); // mỗi mã xác minh chỉ dùng một lần
    setBusy(false);
  }

  const clear = (k: string) => () => setErrs((e) => ({ ...e, [k]: "", all: "" }));
  return (
    <form className="ad-login-form" method="post" noValidate ref={form} onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <Field label="Tên đăng nhập" id="ad-lu" name="u" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="quantri" err={errs.u} onChange={clear("u")} />
      <Field label="Mật khẩu" id="ad-lp" name="p" type="password" autoComplete="current-password" placeholder="••••••••" err={errs.p} onChange={clear("p")} />
      <Turnstile onToken={setToken} resetKey={tries} theme="light" />
      <Err>{errs.all}</Err>
      <button className="ad-btn green ad-login-go" type="submit" disabled={busy}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</button>
      <span className="ad-forgot">Quên mật khẩu? Liên hệ VADI để được cấp lại.</span>
    </form>
  );
}

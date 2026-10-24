"use client";

import { useEffect, useState } from "react";

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";
const BUTTON =
  "rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand700 disabled:opacity-60";

type Status = { ok: boolean; text: string } | null;

async function put(body: Record<string, string>): Promise<Status> {
  const res = await fetch("/api/admin/account", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const d = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, text: "Đã lưu ✓" } : { ok: false, text: d.error ?? "Có lỗi, vui lòng thử lại." };
}

function Message({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <span className={status.ok ? "text-sm font-medium text-brand" : "text-sm font-medium text-accent-red"}>
      {status.text}
    </span>
  );
}

export default function AccountAdmin() {
  const [username, setUsername] = useState("");
  const [mailer, setMailer] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const [email, setEmail] = useState("");
  const [emailPw, setEmailPw] = useState("");
  const [emailStatus, setEmailStatus] = useState<Status>(null);
  const [savingEmail, setSavingEmail] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwStatus, setPwStatus] = useState<Status>(null);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    fetch("/api/admin/account", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setUsername(d.username);
          setEmail(d.email);
          setMailer(d.mailer);
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function saveEmail() {
    setSavingEmail(true);
    setEmailStatus(await put({ currentPassword: emailPw, email }));
    setSavingEmail(false);
    setEmailPw("");
  }

  async function savePassword() {
    if (next !== confirm) {
      setPwStatus({ ok: false, text: "Hai mật khẩu mới chưa khớp nhau." });
      return;
    }
    setSavingPw(true);
    const s = await put({ currentPassword: current, newPassword: next });
    setPwStatus(s && s.ok ? { ok: true, text: "Đã đổi mật khẩu ✓ Các thiết bị khác đã bị đăng xuất." } : s);
    setSavingPw(false);
    if (s?.ok) {
      setCurrent("");
      setNext("");
      setConfirm("");
    }
  }

  if (!loaded) return <p className="text-sm text-muted">Đang tải…</p>;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">Tài khoản &amp; bảo mật</h2>
        <p className="mt-1 text-sm text-muted">
          Tên đăng nhập: <b className="text-ink">{username}</b>
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <h3 className="font-semibold text-ink">Email khôi phục</h3>
          <p className="mt-1 text-sm text-muted">Dùng để nhận link khi quên mật khẩu.</p>
          {!mailer && (
            <p className="mt-2 rounded-lg bg-accent-red/5 px-3 py-2 text-[13px] text-accent-red">
              Máy chủ chưa cấu hình gửi email (SMTP) nên chức năng quên mật khẩu chưa hoạt động.
            </p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Email</label>
          <input type="email" className={FIELD} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Mật khẩu hiện tại (để xác nhận)</label>
          <input
            type="password"
            className={FIELD}
            value={emailPw}
            onChange={(e) => setEmailPw(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={saveEmail} disabled={savingEmail || !emailPw} className={BUTTON}>
            {savingEmail ? "Đang lưu…" : "Lưu email"}
          </button>
          <Message status={emailStatus} />
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-line bg-surface p-6">
        <h3 className="font-semibold text-ink">Đổi mật khẩu</h3>
        <div>
          <label className="text-sm font-medium text-ink">Mật khẩu hiện tại</label>
          <input
            type="password"
            className={FIELD}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Mật khẩu mới</label>
            <input
              type="password"
              className={FIELD}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              placeholder="Ít nhất 8 ký tự"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Nhập lại mật khẩu mới</label>
            <input
              type="password"
              className={FIELD}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={savePassword} disabled={savingPw || !current || !next} className={BUTTON}>
            {savingPw ? "Đang lưu…" : "Đổi mật khẩu"}
          </button>
          <Message status={pwStatus} />
        </div>
      </div>
    </div>
  );
}

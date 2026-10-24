"use client";

import { useEffect, useState } from "react";

type Settings = {
  brandName: string;
  brandTagline: string;
  phone: string;
  hotline: string;
  zalo: string;
  facebook: string;
  email: string;
  address: string;
  hours: string;
  taxId: string;
  gaId: string;
  gscVerification: string;
  fbPixelId: string;
};

const EMPTY: Settings = {
  brandName: "",
  brandTagline: "",
  phone: "",
  hotline: "",
  zalo: "",
  facebook: "",
  email: "",
  address: "",
  hours: "",
  taxId: "",
  gaId: "",
  gscVerification: "",
  fbPixelId: "",
};

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

export default function SettingsAdmin() {
  const [form, setForm] = useState<Settings>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Settings, string>>>({});

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setForm({ ...EMPTY, ...d });
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function save() {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      const d = await res.json().catch(() => null);
      if (d?.settings) setForm({ ...EMPTY, ...d.settings });
      setErrors({});
      setSaved(true);
    } else {
      const d = await res.json().catch(() => ({}));
      setErrors(d.errors ?? {});
    }
  }

  if (!loaded) return <p className="text-sm text-muted">Đang tải…</p>;

  const set = (k: keyof Settings, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="max-w-2xl">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">Thông tin &amp; liên hệ</h2>
        <p className="mt-1 text-sm text-muted">
          Số điện thoại, hotline, Zalo, email, địa chỉ… hiển thị ở header, footer, nút nổi và trang
          liên hệ.
        </p>
      </div>

      <div className="mt-6 grid gap-4 rounded-xl border border-line bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Tên thương hiệu (header/footer)</label>
            <input className={FIELD} value={form.brandName} onChange={(e) => set("brandName", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Dòng phụ dưới logo</label>
            <input className={FIELD} value={form.brandTagline} onChange={(e) => set("brandTagline", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Điện thoại</label>
            <input className={FIELD} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Hotline (mở Zalo/gọi)</label>
            <input className={FIELD} value={form.hotline} onChange={(e) => set("hotline", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Link Zalo</label>
            <input className={FIELD} value={form.zalo} onChange={(e) => set("zalo", e.target.value)} placeholder="https://zalo.me/..." />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Link Facebook</label>
            <input className={FIELD} value={form.facebook} onChange={(e) => set("facebook", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Email</label>
            <input className={FIELD} value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Mã số thuế</label>
            <input className={FIELD} value={form.taxId} onChange={(e) => set("taxId", e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-ink">Địa chỉ</label>
          <input className={FIELD} value={form.address} onChange={(e) => set("address", e.target.value)} />
        </div>

        <div>
          <label className="text-sm font-medium text-ink">Giờ làm việc</label>
          <input className={FIELD} value={form.hours} onChange={(e) => set("hours", e.target.value)} />
        </div>

        <div className="mt-4 border-t border-line pt-6">
          <h3 className="font-display text-lg font-semibold text-ink">Công cụ theo dõi &amp; Google</h3>
          <p className="mt-1 text-sm text-muted">
            Dán mã lấy từ Google / Facebook vào đây. Để trống ô nào thì tắt công cụ đó.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-ink">Google Analytics (mã đo lường)</label>
          <input className={FIELD} value={form.gaId} placeholder="G-XXXXXXXXXX" onChange={(e) => set("gaId", e.target.value)} />
          {errors.gaId ? (
            <p className="mt-1 text-[13px] text-accent-red">{errors.gaId}</p>
          ) : (
            <p className="mt-1 text-[12px] text-muted">Google Analytics → Quản trị → Luồng dữ liệu → mã bắt đầu bằng G-.</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Google Search Console (mã xác minh)</label>
          <input
            className={FIELD}
            value={form.gscVerification}
            placeholder='Dán cả thẻ <meta name="google-site-verification" ...> cũng được'
            onChange={(e) => set("gscVerification", e.target.value)}
          />
          {errors.gscVerification ? (
            <p className="mt-1 text-[13px] text-accent-red">{errors.gscVerification}</p>
          ) : (
            <p className="mt-1 text-[12px] text-muted">Search Console → Thêm tài sản → Thẻ HTML. Lưu xong rồi mới bấm Xác minh bên Google.</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Facebook Pixel (ID)</label>
          <input className={FIELD} value={form.fbPixelId} placeholder="123456789012345" onChange={(e) => set("fbPixelId", e.target.value)} />
          {errors.fbPixelId ? (
            <p className="mt-1 text-[13px] text-accent-red">{errors.fbPixelId}</p>
          ) : (
            <p className="mt-1 text-[12px] text-muted">Trình quản lý sự kiện của Meta → Nguồn dữ liệu → ID Pixel (dãy số).</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand700 disabled:opacity-60"
          >
            {saving ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
          {saved && <span className="text-sm font-medium text-brand">Đã lưu ✓</span>}
        </div>
      </div>
    </div>
  );
}

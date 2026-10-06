"use client";

import { useEffect, useState } from "react";
import { Check, Phone, Trash2 } from "lucide-react";

type Submission = {
  id: string;
  name: string;
  phone: string;
  need: string;
  createdAt: string;
  handled?: boolean;
};

export default function SubmissionsAdmin() {
  const [list, setList] = useState<Submission[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/submissions", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        setList(Array.isArray(d) ? d : []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function persist(next: Submission[]) {
    setSaving(true);
    const res = await fetch("/api/admin/submissions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const d = await res.json();
      setList(d.list ?? next);
    }
    setSaving(false);
  }

  function fmt(iso: string) {
    try {
      return new Date(iso).toLocaleString("vi-VN");
    } catch {
      return iso;
    }
  }

  if (!loaded) return <p className="text-sm text-muted">Đang tải…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Yêu cầu tư vấn</h2>
          <p className="mt-1 text-sm text-muted">
            Khách gửi từ form liên hệ / nút tư vấn nổi. Gọi lại và đánh dấu đã xử lý.
          </p>
        </div>
        {saving && <span className="text-[13px] text-muted">Đang lưu…</span>}
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có yêu cầu nào.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-muted">
                <th className="px-4 py-3 font-semibold">Khách</th>
                <th className="px-4 py-3 font-semibold">Điện thoại</th>
                <th className="px-4 py-3 font-semibold">Nhu cầu</th>
                <th className="px-4 py-3 font-semibold">Thời gian</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s, i) => (
                <tr
                  key={s.id}
                  className={`border-b border-line last:border-0 ${s.handled ? "bg-bg/60" : ""}`}
                >
                  <td className="px-4 py-3 text-[14px] font-medium text-ink">
                    {s.name}
                    {s.handled ? (
                      <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                        đã xử lý
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-[14px]">
                    <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1.5 font-semibold text-brand">
                      <Phone className="h-3.5 w-3.5" /> {s.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[13px] text-muted">{s.need}</td>
                  <td className="px-4 py-3 text-[13px] text-muted">{fmt(s.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() =>
                          persist(list.map((it, idx) => (idx === i ? { ...it, handled: !it.handled } : it)))
                        }
                        title={s.handled ? "Đánh dấu chưa xử lý" : "Đánh dấu đã xử lý"}
                        className="grid h-8 w-8 place-items-center rounded-lg text-brand transition-colors hover:bg-brand/10"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Xoá yêu cầu của ${s.name}?`)) {
                            persist(list.filter((_, idx) => idx !== i));
                          }
                        }}
                        title="Xoá"
                        className="grid h-8 w-8 place-items-center rounded-lg text-accent-red transition-colors hover:bg-accent-red/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

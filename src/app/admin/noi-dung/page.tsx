"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { SiteContent } from "@/content/pages";
import { SEO_PAGES } from "@/content/seo-pages";
import SeoFields from "@/components/admin/seo-fields";

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {desc && <p className="mt-0.5 text-[13px] text-muted">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export default function ContentAdmin() {
  const [c, setC] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setC(d))
      .catch(() => setC(null));
  }, []);

  async function save() {
    if (!c) return;
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(c),
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  }

  if (!c) return <p className="text-sm text-muted">Đang tải…</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">Nội dung trang</h2>
        <p className="mt-1 text-sm text-muted">
          Sửa phần chữ và số liệu hiển thị trên trang chủ, trang giới thiệu và trang dịch vụ.
        </p>
      </div>

      <Card title="Trang chủ — khối đầu" desc="Tiêu đề lớn, mô tả và 2 nút kêu gọi.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Tiêu đề (phần thường)</label>
            <input className={FIELD} value={c.home.heroTitle} onChange={(e) => setC({ ...c, home: { ...c.home, heroTitle: e.target.value } })} />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Tiêu đề (phần nhấn xanh)</label>
            <input className={FIELD} value={c.home.heroTitleAccent} onChange={(e) => setC({ ...c, home: { ...c.home, heroTitleAccent: e.target.value } })} />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Mô tả ngắn</label>
          <textarea rows={3} className={FIELD} value={c.home.heroLede} onChange={(e) => setC({ ...c, home: { ...c.home, heroLede: e.target.value } })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink">Nút chính</label>
            <input className={FIELD} value={c.home.ctaPrimary} onChange={(e) => setC({ ...c, home: { ...c.home, ctaPrimary: e.target.value } })} />
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Nút phụ</label>
            <input className={FIELD} value={c.home.ctaSecondary} onChange={(e) => setC({ ...c, home: { ...c.home, ctaSecondary: e.target.value } })} />
          </div>
        </div>
      </Card>

      <Card title="Video giới thiệu" desc="Dán link YouTube của video giới thiệu. Để trống thì chỉ hiện ảnh bìa.">
        <div>
          <label className="text-sm font-medium text-ink">Link YouTube</label>
          <input className={FIELD} value={c.home.videoUrl ?? ""} placeholder="https://www.youtube.com/watch?v=..." onChange={(e) => setC({ ...c, home: { ...c.home, videoUrl: e.target.value } })} />
        </div>
      </Card>

      <Card title="Dải số liệu" desc="4 con số chạy ở đầu trang chủ.">
        {c.stats.map((s, i) => (
          <div key={i} className="flex gap-2">
            <input className={`${FIELD} mt-0`} value={s.value} placeholder="288 tỷ" onChange={(e) => setC({ ...c, stats: c.stats.map((it, idx) => (idx === i ? { ...it, value: e.target.value } : it)) })} />
            <input className={`${FIELD} mt-0`} value={s.label} placeholder="Vốn điều lệ" onChange={(e) => setC({ ...c, stats: c.stats.map((it, idx) => (idx === i ? { ...it, label: e.target.value } : it)) })} />
            <button onClick={() => setC({ ...c, stats: c.stats.filter((_, idx) => idx !== i) })} className="grid h-10 w-10 flex-none place-items-center rounded-lg text-accent-red hover:bg-accent-red/10">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button onClick={() => setC({ ...c, stats: [...c.stats, { value: "", label: "" }] })} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
          <Plus className="h-4 w-4" /> Thêm số liệu
        </button>
      </Card>

      <Card title="Chứng nhận & hồ sơ">
        {c.certifications.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input className={`${FIELD} mt-0`} value={it.name} placeholder="Chứng nhận ATTP" onChange={(e) => setC({ ...c, certifications: c.certifications.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)) })} />
            <input className={`${FIELD} mt-0`} value={it.note} placeholder="An toàn thực phẩm" onChange={(e) => setC({ ...c, certifications: c.certifications.map((x, idx) => (idx === i ? { ...x, note: e.target.value } : x)) })} />
            <button onClick={() => setC({ ...c, certifications: c.certifications.filter((_, idx) => idx !== i) })} className="grid h-10 w-10 flex-none place-items-center rounded-lg text-accent-red hover:bg-accent-red/10">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button onClick={() => setC({ ...c, certifications: [...c.certifications, { name: "", note: "" }] })} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
          <Plus className="h-4 w-4" /> Thêm chứng nhận
        </button>
      </Card>

      <Card title="Đối tác & khách tiêu biểu" desc="Mỗi dòng một tên.">
        <textarea rows={6} className={FIELD} value={c.partners.join("\n")} onChange={(e) => setC({ ...c, partners: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })} />
      </Card>

      <Card title="Trang giới thiệu — đoạn giới thiệu">
        <div>
          <label className="text-sm font-medium text-ink">Tiêu đề</label>
          <input className={FIELD} value={c.about.title} onChange={(e) => setC({ ...c, about: { ...c.about, title: e.target.value } })} />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Đoạn mô tả</label>
          <textarea rows={3} className={FIELD} value={c.about.lead} onChange={(e) => setC({ ...c, about: { ...c.about, lead: e.target.value } })} />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Các ý nổi bật (mỗi dòng một ý)</label>
          <textarea rows={4} className={FIELD} value={c.about.points.join("\n")} onChange={(e) => setC({ ...c, about: { ...c.about, points: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) } })} />
        </div>
      </Card>

      <Card title="Trang dịch vụ">
        <div>
          <label className="text-sm font-medium text-ink">Tiêu đề mục</label>
          <input className={FIELD} value={c.services.heading} onChange={(e) => setC({ ...c, services: { ...c.services, heading: e.target.value } })} />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">Mô tả mục</label>
          <textarea rows={2} className={FIELD} value={c.services.lead} onChange={(e) => setC({ ...c, services: { ...c.services, lead: e.target.value } })} />
        </div>
        <div className="space-y-3">
          {c.services.items.map((s, i) => (
            <div key={i} className="rounded-lg border border-line bg-bg p-3">
              <div className="flex gap-2">
                <input className={`${FIELD} mt-0`} value={s.tag} placeholder="Nhãn (Theo hợp đồng)" onChange={(e) => setC({ ...c, services: { ...c.services, items: c.services.items.map((x, idx) => (idx === i ? { ...x, tag: e.target.value } : x)) } })} />
                <input className={`${FIELD} mt-0`} value={s.title} placeholder="Tên dịch vụ" onChange={(e) => setC({ ...c, services: { ...c.services, items: c.services.items.map((x, idx) => (idx === i ? { ...x, title: e.target.value } : x)) } })} />
                <button onClick={() => setC({ ...c, services: { ...c.services, items: c.services.items.filter((_, idx) => idx !== i) } })} className="grid h-10 w-10 flex-none place-items-center rounded-lg text-accent-red hover:bg-accent-red/10">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea rows={2} className={FIELD} value={s.desc} placeholder="Mô tả dịch vụ" onChange={(e) => setC({ ...c, services: { ...c.services, items: c.services.items.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)) } })} />
            </div>
          ))}
          <button onClick={() => setC({ ...c, services: { ...c.services, items: [...c.services.items, { tag: "", title: "", desc: "" }] } })} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
            <Plus className="h-4 w-4" /> Thêm dịch vụ
          </button>
        </div>
      </Card>

      <Card title="SEO các trang" desc="Tiêu đề và mô tả hiện trên Google cho từng trang. Để trống thì dùng nội dung mặc định.">
        {SEO_PAGES.map((pg) => (
          <div key={pg.key}>
            <p className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-gold600">{pg.name}</p>
            <SeoFields
              value={c.seo?.[pg.key]}
              onChange={(seo) => setC({ ...c, seo: { ...c.seo, [pg.key]: seo } })}
              fallbackTitle={pg.title}
              fallbackDescription={pg.description}
              path={pg.path}
            />
          </div>
        ))}
      </Card>

      <div className="sticky bottom-4 flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-brand700 disabled:opacity-60"
        >
          {saving ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
        {saved && <span className="text-sm font-medium text-brand">Đã lưu ✓</span>}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ImageIcon, Pencil, Plus, Trash2, X } from "lucide-react";
import SeoFields from "@/components/admin/seo-fields";
import type { Seo } from "@/lib/seo";

type Product = {
  slug: string;
  name: string;
  group: string;
  tagline: string;
  desc: string;
  specs: string[];
  origin: string;
  certifications: string[];
  trace: string;
  image?: string;
  seo?: Seo;
};
type Group = { slug: string; name: string };

const EMPTY: Product = {
  slug: "",
  name: "",
  group: "",
  tagline: "",
  desc: "",
  specs: [],
  origin: "",
  certifications: [],
  trace: "",
  image: "",
};

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

export default function ProductsAdmin() {
  const [list, setList] = useState<Product[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<Product>(EMPTY);
  const [specsText, setSpecsText] = useState("");
  const [certsText, setCertsText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetch("/api/admin/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setList(Array.isArray(d.products) ? d.products : []);
          setGroups(Array.isArray(d.groups) ? d.groups : []);
        }
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function persist(next: Product[]) {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const d = await res.json();
      setList(d.products ?? next);
      setSaved(true);
    }
    setSaving(false);
  }

  function openNew() {
    setForm({ ...EMPTY, group: groups[0]?.slug ?? "" });
    setSpecsText("");
    setCertsText("");
    setFormError("");
    setOpen("new");
  }

  function openEdit(i: number) {
    const p = list[i];
    setForm({ ...EMPTY, ...p });
    setSpecsText(p.specs.join(", "));
    setCertsText(p.certifications.join(", "));
    setFormError("");
    setOpen(i);
  }

  async function submit() {
    if (!form.name.trim()) {
      setFormError("Nhập tên sản phẩm.");
      return;
    }
    if (!form.image?.trim()) {
      setFormError("Vui lòng tải ảnh sản phẩm (bắt buộc).");
      return;
    }
    const cleaned: Product = {
      ...form,
      name: form.name.trim(),
      specs: specsText.split(",").map((s) => s.trim()).filter(Boolean),
      certifications: certsText.split(",").map((s) => s.trim()).filter(Boolean),
    };
    if (open === "new") await persist([...list, cleaned]);
    else if (typeof open === "number") await persist(list.map((it, i) => (i === open ? cleaned : it)));
    setOpen(null);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (res.ok) {
      const d = await res.json();
      setForm((f) => ({ ...f, image: d.url }));
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error ?? "Tải ảnh thất bại");
    }
    setUploading(false);
  }

  if (!loaded) return <p className="text-sm text-muted">Đang tải…</p>;

  const groupName = (slug: string) => groups.find((g) => g.slug === slug)?.name ?? slug;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Sản phẩm</h2>
          <p className="mt-1 text-sm text-muted">Thêm, sửa, xoá gạo; đổi quy cách, vùng trồng, mã lô truy xuất.</p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand700"
        >
          <Plus className="h-4 w-4" /> Thêm sản phẩm
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-surface">
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có sản phẩm nào.</p>
        ) : (
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-muted">
                <th className="px-4 py-3 font-semibold">Ảnh</th>
                <th className="px-4 py-3 font-semibold">Tên</th>
                <th className="px-4 py-3 font-semibold">Nhóm</th>
                <th className="px-4 py-3 font-semibold">Mã lô</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={`${p.slug}-${i}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="h-12 w-16 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-12 w-16 place-items-center rounded-lg bg-bg text-muted">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[14px] font-medium text-ink">{p.name}</td>
                  <td className="px-4 py-3 text-[13px] text-muted">{groupName(p.group)}</td>
                  <td className="px-4 py-3 text-[13px] text-muted">{p.trace}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(i)} title="Sửa" className="grid h-8 w-8 place-items-center rounded-lg text-brand hover:bg-brand/10">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Xoá "${p.name}"?`)) persist(list.filter((_, idx) => idx !== i));
                        }}
                        title="Xoá"
                        className="grid h-8 w-8 place-items-center rounded-lg text-accent-red hover:bg-accent-red/10"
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

      {saved && <p className="mt-3 text-sm font-medium text-brand">Đã lưu ✓</p>}

      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(null)} aria-hidden />
          <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                {open === "new" ? "Thêm sản phẩm" : "Sửa sản phẩm"}
              </h3>
              <button onClick={() => setOpen(null)} aria-label="Đóng" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-bg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <div>
                <label className="text-sm font-medium text-ink">
                  Ảnh sản phẩm <span className="text-accent-red">*</span>
                </label>
                <div className="mt-2 flex items-center gap-4">
                  {form.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.image} alt="" className="h-20 w-28 rounded-lg border border-line object-cover" />
                  ) : (
                    <div className="grid h-20 w-28 place-items-center rounded-lg border border-dashed border-line bg-bg text-muted">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-[13px] font-medium text-brand hover:bg-bg">
                      {uploading ? "Đang tải…" : form.image ? "Đổi ảnh" : "Tải ảnh lên"}
                      <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
                    </label>
                    {form.image ? (
                      <button onClick={() => setForm((f) => ({ ...f, image: "" }))} className="text-left text-[13px] text-accent-red">
                        Bỏ ảnh
                      </button>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1 text-[12px] text-muted">
                  Bắt buộc — ảnh hiển thị ở danh sách và trang chi tiết sản phẩm.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-ink">Tên sản phẩm</label>
                  <input className={FIELD} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Gạo ST25" />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">Nhóm</label>
                  <select className={FIELD} value={form.group} onChange={(e) => setForm((f) => ({ ...f, group: e.target.value }))}>
                    {groups.map((g) => (
                      <option key={g.slug} value={g.slug}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-ink">Nhãn phụ (tagline)</label>
                <input className={FIELD} value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} placeholder="Cao cấp · Chuyển đổi hữu cơ" />
              </div>

              <div>
                <label className="text-sm font-medium text-ink">Mô tả</label>
                <textarea rows={3} className={FIELD} value={form.desc} onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-ink">Vùng trồng</label>
                  <input className={FIELD} value={form.origin} onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))} />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">Mã lô truy xuất</label>
                  <input className={FIELD} value={form.trace} onChange={(e) => setForm((f) => ({ ...f, trace: e.target.value }))} placeholder="LS-2026-0142" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-ink">Quy cách (cách nhau dấu phẩy)</label>
                  <input className={FIELD} value={specsText} onChange={(e) => setSpecsText(e.target.value)} placeholder="Túi 5kg, Bao 10kg" />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">Chứng nhận (cách nhau dấu phẩy)</label>
                  <input className={FIELD} value={certsText} onChange={(e) => setCertsText(e.target.value)} placeholder="ATTP, Tự công bố" />
                </div>
              </div>

              <SeoFields
                value={form.seo}
                onChange={(seo) => setForm((f) => ({ ...f, seo }))}
                fallbackTitle={`${form.name || "Tên sản phẩm"}${form.tagline ? ` — ${form.tagline}` : ""} | Lam Sơn Thái Bình`}
                fallbackDescription={form.desc}
                path={`/san-pham/${form.slug || "..."}`}
              />

              {formError && <p className="text-sm text-accent-red">{formError}</p>}
            </div>

            <div className="flex shrink-0 justify-end gap-3 border-t border-line px-6 py-4">
              <button onClick={() => setOpen(null)} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:bg-bg">
                Huỷ
              </button>
              <button
                onClick={submit}
                disabled={saving}
                className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand700 disabled:opacity-60"
              >
                {saving ? "Đang lưu…" : "Lưu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

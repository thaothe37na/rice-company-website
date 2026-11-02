"use client";

import { useEffect, useState } from "react";
import { ImageIcon, Pencil, Plus, Trash2, X } from "lucide-react";
import { categories } from "@/content/news";
import MarkdownEditor from "@/components/admin/markdown-editor";
import SeoFields from "@/components/admin/seo-fields";
import { SeoChecklist, SeoSummary, useSeoReport } from "@/components/admin/seo-checker";
import { site } from "@/content/site";
import type { Seo } from "@/lib/seo";
import { slugify } from "@/lib/slug";

type Post = {
  slug?: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body?: string;
  image?: string;
  seo?: Seo;
};

const EMPTY: Post = {
  title: "",
  category: categories[0] ?? "",
  date: new Date().toISOString().slice(0, 10),
  excerpt: "",
  body: "",
  image: "",
};

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

export default function NewsAdmin() {
  const [list, setList] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState<number | "new" | null>(null);
  const [form, setForm] = useState<Post>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  // bài mới: đường dẫn tự tạo từ tiêu đề nếu admin không tự nhập
  const slug = slugify(form.slug || form.title);
  const fallbackSeoTitle = `${form.title || "Tiêu đề bài viết"} | Lam Sơn Thái Bình`;
  const seoReport = useSeoReport({
    keyword: form.seo?.keyword,
    title: form.title,
    seoTitle: form.seo?.title,
    fallbackSeoTitle: form.title ? fallbackSeoTitle : "",
    seoDescription: form.seo?.description,
    excerpt: form.excerpt,
    slug,
    body: form.body,
    coverImage: form.image,
    otherKeywords: list.filter((_, i) => i !== open).map((p) => p.seo?.keyword ?? ""),
    siteHost: site.url,
  });

  useEffect(() => {
    fetch("/api/admin/news", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        setList(Array.isArray(d) ? d : []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function persist(next: Post[]) {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/news", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const d = await res.json();
      setList(d.list ?? next);
      setSaved(true);
    }
    setSaving(false);
  }

  function openNew() {
    setForm({ ...EMPTY, date: new Date().toISOString().slice(0, 10) });
    setFormError("");
    setOpen("new");
  }

  function openEdit(i: number) {
    setForm({ ...EMPTY, ...list[i] });
    setFormError("");
    setOpen(i);
  }

  async function submit() {
    if (!form.title.trim()) {
      setFormError("Nhập tiêu đề bài viết.");
      return;
    }
    const cleaned: Post = { ...form, title: form.title.trim(), body: (form.body ?? "").trim() };
    if (open === "new") cleaned.slug = slug || undefined;
    if (open === "new") await persist([...list, cleaned]);
    else if (typeof open === "number") await persist(list.map((it, i) => (i === open ? cleaned : it)));
    setOpen(null);
  }

  async function uploadInto(kind: "cover" | "body", file: File | undefined) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    if (res.ok) {
      const { url } = await res.json();
      if (kind === "cover") setForm((f) => ({ ...f, image: url }));
      else setForm((f) => ({ ...f, body: `${f.body ?? ""}\n\n![ảnh bài viết](${url})\n` }));
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error ?? "Tải ảnh thất bại");
    }
    setUploading(false);
  }

  if (!loaded) return <p className="text-sm text-muted">Đang tải…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">Tin tức</h2>
          <p className="mt-1 text-sm text-muted">
            Soạn bài như một trang báo: tiêu đề, ảnh bìa, nội dung có định dạng.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand700"
        >
          <Plus className="h-4 w-4" /> Thêm bài viết
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-surface">
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có bài viết nào.</p>
        ) : (
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-muted">
                <th className="px-4 py-3 font-semibold">Ảnh bìa</th>
                <th className="px-4 py-3 font-semibold">Tiêu đề</th>
                <th className="px-4 py-3 font-semibold">Danh mục</th>
                <th className="px-4 py-3 font-semibold">Ngày</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={`${p.slug}-${i}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="h-12 w-20 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-12 w-20 place-items-center rounded-lg bg-bg text-muted">
                        <ImageIcon className="h-4 w-4" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[14px] font-medium text-ink">{p.title}</td>
                  <td className="px-4 py-3 text-[13px] text-muted">{p.category}</td>
                  <td className="px-4 py-3 text-[13px] text-muted">{p.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(i)} title="Sửa" className="grid h-8 w-8 place-items-center rounded-lg text-brand hover:bg-brand/10">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Xoá "${p.title}"?`)) persist(list.filter((_, idx) => idx !== i));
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
          <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col lg:max-w-6xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-6 py-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                {open === "new" ? "Thêm bài viết" : "Sửa bài viết"}
              </h3>
              <button onClick={() => setOpen(null)} aria-label="Đóng" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-bg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-1 lg:overflow-hidden">
            <div className="space-y-4 p-6 lg:overflow-y-auto">
              <div>
                <label className="text-sm font-medium text-ink">Tiêu đề</label>
                <input className={FIELD} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Tiêu đề bài viết" />
              </div>

              <div>
                <label className="text-sm font-medium text-ink">Đường dẫn</label>
                {open === "new" ? (
                  <div className="mt-2 flex items-center rounded-lg border border-line bg-bg focus-within:border-brand">
                    <span className="shrink-0 pl-3 text-[13px] text-muted">/tin-tuc/</span>
                    <input
                      className="w-full min-w-0 bg-transparent py-2.5 pr-3 text-[14px] text-ink outline-none"
                      value={form.slug ?? ""}
                      placeholder={slugify(form.title) || "tu-dong-theo-tieu-de"}
                      onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                      onBlur={() => setForm((f) => ({ ...f, slug: f.slug ? slugify(f.slug) : "" }))}
                    />
                  </div>
                ) : (
                  <p className="mt-2 rounded-lg bg-bg px-3 py-2.5 text-[13px] text-muted">
                    /tin-tuc/{form.slug} <span className="text-[12px]">· bài đã đăng nên giữ nguyên để không hỏng link cũ</span>
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-ink">Danh mục</label>
                  <select className={FIELD} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">Ngày đăng</label>
                  <input type="date" className={FIELD} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-ink">Mô tả ngắn (hiện ở danh sách)</label>
                <textarea rows={2} className={FIELD} value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} />
              </div>

              <div>
                <label className="text-sm font-medium text-ink">Ảnh bìa</label>
                <div className="mt-2 flex items-center gap-3">
                  {form.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.image} alt="" className="h-16 w-24 rounded-lg object-cover" />
                  ) : (
                    <div className="grid h-16 w-24 place-items-center rounded-lg bg-bg text-muted">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                  )}
                  <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-[13px] font-medium text-brand hover:bg-bg">
                    {uploading ? "Đang tải…" : "Tải ảnh bìa"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => uploadInto("cover", e.target.files?.[0])} />
                  </label>
                  {form.image ? (
                    <button onClick={() => setForm((f) => ({ ...f, image: "" }))} className="text-[13px] text-accent-red">
                      Bỏ ảnh
                    </button>
                  ) : null}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink">Nội dung bài viết</label>
                  <label className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-[12px] font-medium text-brand hover:bg-bg">
                    {uploading ? "Đang tải…" : "+ Chèn ảnh vào bài"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => uploadInto("body", e.target.files?.[0])} />
                  </label>
                </div>
                <div className="mt-2">
                  <MarkdownEditor key={String(open)} value={form.body ?? ""} onChange={(md) => setForm((f) => ({ ...f, body: md }))} />
                </div>
              </div>

              <SeoFields
                value={form.seo}
                onChange={(seo) => setForm((f) => ({ ...f, seo }))}
                fallbackTitle={fallbackSeoTitle}
                fallbackDescription={form.excerpt}
                path={`/tin-tuc/${slug || "..."}`}
              />

              {formError &&<p className="text-sm text-accent-red">{formError}</p>}
            </div>

            <aside className="border-t border-line bg-bg/60 p-6 lg:overflow-y-auto lg:border-l lg:border-t-0 lg:p-5">
              <SeoChecklist
                report={seoReport}
                keyword={form.seo?.keyword ?? ""}
                onKeywordChange={(keyword) => setForm((f) => ({ ...f, seo: { ...f.seo, keyword } }))}
              />
            </aside>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-3 py-3 sm:gap-3 sm:px-6 sm:py-4">
              <div className="mr-auto">
                <SeoSummary report={seoReport} />
              </div>
              <button onClick={() => setOpen(null)} className="hidden rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:bg-bg sm:block">
                Huỷ
              </button>
              <button
                onClick={submit}
                disabled={saving}
                className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand700 disabled:opacity-60 sm:px-6"
              >
                {saving ? "Đang lưu…" : open === "new" ? "Xuất bản" : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

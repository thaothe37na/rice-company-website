"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/components/admin/api";
import { useLeaveGuard } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { newsStatus } from "@/components/admin/labels";
import Rte from "@/components/admin/rte";
import { SeoChecklist, useSeoReport } from "@/components/admin/seo-checker";
import { Area, Err, Field, Head, Pick, RouteList, Rows, Slot } from "@/components/admin/ui";
import { useForm } from "@/components/admin/use-form";
import { type ArticleInput, parseArticle } from "@/components/admin/validate";
import { NEWS_CATS, dmy } from "@/lib/catalog";
import { BRAND, SITE_URL } from "@/lib/site";
import { slugify } from "@/lib/slug";
import type { Article, NewsCatId } from "@/lib/types";

const LIST = "/quan-tri/tin-tuc";
type Form = ArticleInput & { slug: string };
const blank = (today: string): Form => ({ slug: "", title: "", date: today, cat: "gia-lua-gao", img: "", alt: "", excerpt: "", lead: "", body: "", tags: [], status: "draft" });

export default function NewsForm({ article, today, otherKeywords }: { article?: Article; today: string; otherKeywords: string[] }) {
  const { f, set, errs, submit, dirty, busy, toast, router } = useForm<Form>(article ?? blank(today), ".ad-pf");
  useLeaveGuard(dirty);
  const [upBusy, setUpBusy] = useState(false);
  const state = article ? newsStatus(article, today) : "draft";
  const live = state === "pub"; // đã lên web thì giữ đường dẫn
  const seo = (v: NonNullable<ArticleInput["seo"]>) => set({ seo: { ...f.seo, ...v } });
  const slug = slugify(f.slug) || slugify(f.title);
  const report = useSeoReport({
    keyword: f.seo?.keyword, title: f.title, seoTitle: f.seo?.title, fallbackSeoTitle: `${f.title} | ${BRAND}`, seoDescription: f.seo?.description,
    excerpt: f.excerpt || f.lead, slug, body: `${f.lead}\n\n${f.body}`, coverImage: f.img, otherKeywords, siteHost: new URL(SITE_URL).host,
  });
  const wait = busy || upBusy;
  const save = (status: Article["status"]) => {
    const { slug: own, ...item } = { ...f, status };
    submit(parseArticle(item), async (value) => {
      await api(article ? "PUT" : "POST", "news", { slug: article?.slug, newSlug: live ? "" : own, item: value });
      toast(status === "draft" ? "Đã lưu bản nháp" : value.date > today ? `Đã hẹn đăng ngày ${dmy(value.date)}` : live ? "Đã lưu bài viết" : "Đã đăng bài");
      router.replace(LIST);
    });
  };
  const later = f.date > today;
  return (
    <>
      <Head crumb="Tin tức" back={LIST} title={article ? "Sửa bài viết" : "Viết bài mới"}
        lead={live ? "Bài đang hiện trên website. Bấm Lưu thay đổi để cập nhật." : "Lưu nháp bất cứ lúc nào. Chọn ngày sau hôm nay để hẹn giờ đăng."}
        actions={<>
          {live && <a className="ad-btn" href={`/tin-tuc/${article!.slug}`} target="_blank"><Ic n="ext" s={16} w={2} />Xem bài</a>}
          <button type="button" className="ad-btn" disabled={wait} onClick={() => { if (state === "draft" || window.confirm("Gỡ bài khỏi website và chuyển về bản nháp?")) save("draft"); }}>{state === "draft" ? "Lưu nháp" : "Chuyển về nháp"}</button>
          <button type="submit" form="ad-nform" className="ad-btn green" disabled={wait}>{busy ? "Đang lưu…" : later ? "Hẹn giờ đăng" : live ? "Lưu thay đổi" : "Đăng bài"}</button>
        </>} />
      <form className="ad-pf" id="ad-nform" noValidate onSubmit={(e) => { e.preventDefault(); if (!wait) save("pub"); }}>
        <div className="ad-pf-main">
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Bài viết</h2>
            <Field label="Tiêu đề" span value={f.title} maxLength={160} placeholder="Ví dụ: Giá lúa gạo tuần này: diễn biến và dự báo" err={errs.title} onChange={(e) => set({ title: e.target.value })} />
            <Area label="Mô tả ngắn (hiện ở danh sách tin)" span value={f.excerpt} maxLength={400} placeholder="Một đến hai câu tóm tắt bài" err={errs.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
            <Area label="Đoạn mở đầu" span value={f.lead} maxLength={800} placeholder="Đoạn chữ lớn đầu bài. Để trống thì dùng mô tả ngắn." onChange={(e) => set({ lead: e.target.value })} />
            <Rte id="ad-n-body" big label="Nội dung" value={f.body} max={100000} alt={f.title} placeholder="Viết nội dung bài. Dùng nút Tiêu đề để chia các phần, nút Ảnh để chèn ảnh." onChange={(body) => set({ body })} onBusy={setUpBusy} />
            {errs.body && <div className="span2"><Err>{errs.body}</Err></div>}
            <Rows label="Thẻ chủ đề cuối bài" add="Thêm thẻ" rows={f.tags} max={10} err={errs.tags} cols={[{ ph: "Gạo ST25", label: "Tên thẻ" }, { ph: "/san-pham/st25", label: "Đường dẫn", list: "ad-routes" }]} hint="Để trống đường dẫn thì thẻ dẫn về chuyên mục của bài." onChange={(r) => set({ tags: r as [string, string][] })} />
            <RouteList />
          </section>
          <section className="ad-pf-sec ad-col">
            <h2 className="ad-h2">Hiện trên Google</h2>
            <Field label="Tiêu đề trên Google" value={f.seo?.title ?? ""} maxLength={120} placeholder={`${f.title || "Tiêu đề bài"} | ${BRAND}`} hint={<>Để trống thì dùng tiêu đề bài. {(f.seo?.title ?? "").length}/60</>} onChange={(e) => seo({ title: e.target.value })} />
            <Area label="Mô tả trên Google" value={f.seo?.description ?? ""} maxLength={320} placeholder={f.excerpt} hint={<>Để trống thì dùng mô tả ngắn. {(f.seo?.description ?? "").length}/160</>} onChange={(e) => seo({ description: e.target.value })} />
            <Field label="Đường dẫn" value={f.slug} maxLength={120} placeholder={slugify(f.title) || "gia-lua-gao-tuan-nay"} disabled={live} err={errs.slug} hint={live ? "Bài đã lên web nên giữ nguyên đường dẫn, để link đã chia sẻ không hỏng." : `${SITE_URL.replace(/^https?:\/\//, "")}/tin-tuc/${slug || "…"}`} onChange={(e) => set({ slug: e.target.value })} />
          </section>
        </div>
        <aside className="ad-pf-side" aria-label="Cài đặt bài viết">
          <section className="ad-col">
            <h2 className="ad-h3">Đăng bài</h2>
            <Pick label="Chuyên mục" value={f.cat} options={NEWS_CATS.map((c) => [c.id, c.name] as const)} onChange={(e) => set({ cat: e.target.value as NewsCatId })} />
            <Field label="Ngày đăng" type="date" value={f.date} err={errs.date} hint={later ? `Bài tự hiện trên web ngày ${dmy(f.date)}.` : undefined} onChange={(e) => set({ date: e.target.value })} />
          </section>
          <section className="ad-col">
            <h2 className="ad-h3">Ảnh bìa</h2>
            <Slot label="Ảnh ngang, từ 1200px" src={f.img} ratio="16 / 10" err={errs.img} rm onChange={(img) => set({ img })} />
            <Field label="Mô tả ảnh" value={f.alt} maxLength={200} placeholder="Nông dân gặt lúa ở Đông Hưng" onChange={(e) => set({ alt: e.target.value })} />
          </section>
          <SeoChecklist report={report} keyword={f.seo?.keyword ?? ""} onKeyword={(keyword) => seo({ keyword })} />
        </aside>
      </form>
    </>
  );
}

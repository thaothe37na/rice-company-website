"use client";

import { site } from "@/content/site";
import { SEO_DESC_MAX, SEO_TITLE_MAX, type Seo } from "@/lib/seo";

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

function Count({ n, max }: { n: number; max: number }) {
  return <span className={n > max ? "text-accent-red" : "text-muted"}>{n}/{max}</span>;
}

/**
 * Ô tiêu đề + mô tả SEO, kèm bản xem trước giống kết quả Google.
 * Để trống thì web tự dùng tiêu đề / mô tả mặc định (hiện mờ trong ô).
 */
export default function SeoFields({
  value,
  onChange,
  fallbackTitle,
  fallbackDescription,
  path,
}: {
  value?: Seo;
  onChange: (seo: Seo) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  path: string;
}) {
  const title = value?.title ?? "";
  const description = value?.description ?? "";
  const shownTitle = title || fallbackTitle;
  const shownDesc = description || fallbackDescription;

  return (
    <div className="rounded-lg border border-dashed border-line p-4">
      <p className="text-sm font-semibold text-ink">SEO (hiện trên Google)</p>
      <p className="mt-0.5 text-[12px] text-muted">Để trống thì web tự lấy tiêu đề và mô tả ở trên.</p>

      <div className="mt-3">
        <label className="flex justify-between text-sm font-medium text-ink">
          Tiêu đề SEO <Count n={title.length} max={SEO_TITLE_MAX} />
        </label>
        <input
          className={FIELD}
          value={title}
          placeholder={fallbackTitle}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
        />
      </div>
      <div className="mt-3">
        <label className="flex justify-between text-sm font-medium text-ink">
          Mô tả SEO <Count n={description.length} max={SEO_DESC_MAX} />
        </label>
        <textarea
          rows={2}
          className={FIELD}
          value={description}
          placeholder={fallbackDescription}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
      </div>

      <div className="mt-3 rounded-lg bg-white p-3 font-sans">
        <p className="text-[12px] text-[#4d5156]">{site.url.replace(/^https?:\/\//, "")}{path === "/" ? "" : ` › ${path.replace(/^\//, "").replace(/\//g, " › ")}`}</p>
        <p className="mt-0.5 truncate text-[17px] leading-snug text-[#1a0dab]">{shownTitle || "—"}</p>
        <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#4d5156]">{shownDesc || "—"}</p>
      </div>
    </div>
  );
}

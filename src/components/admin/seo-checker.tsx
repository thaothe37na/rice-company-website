"use client";

import { useEffect, useMemo, useState } from "react";
import { scoreLabel, scoreSeo, type SeoInput, type SeoReport, type SeoStatus } from "@/lib/seo-score";

const DOT: Record<SeoStatus, string> = {
  good: "bg-[#2f8f55]",
  ok: "bg-[#e08a1e]",
  bad: "bg-accent-red",
};
const TEXT: Record<SeoStatus, string> = {
  good: "text-[#2f8f55]",
  ok: "text-[#b86b0c]",
  bad: "text-accent-red",
};
const LABEL: Record<SeoStatus, string> = { good: "Đạt", ok: "Nên sửa", bad: "Cần sửa" };
const ORDER: Record<SeoStatus, number> = { bad: 0, ok: 1, good: 2 };

const FIELD =
  "mt-2 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus-visible:border-brand";

export const SEO_PANEL_ID = "seo-checklist";

/** Chấm điểm lại sau khi admin ngừng gõ một chút, đỡ giật khi bài dài. */
export function useSeoReport(input: SeoInput, delay = 300): SeoReport {
  const key = JSON.stringify(input);
  const [debounced, setDebounced] = useState(key);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(key), delay);
    return () => clearTimeout(t);
  }, [key, delay]);
  return useMemo(() => scoreSeo(JSON.parse(debounced) as SeoInput), [debounced]);
}

function counts(report: SeoReport) {
  const c = { good: 0, ok: 0, bad: 0 };
  for (const x of report.checks) c[x.status]++;
  return c;
}

/** Cuộn khung chứa (không cuộn cả hộp thoại) tới danh sách chi tiết. */
function showPanel() {
  const el = document.getElementById(SEO_PANEL_ID);
  if (!el) return;
  let box = el.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  if (box) box.scrollBy({ top: el.getBoundingClientRect().top - box.getBoundingClientRect().top - 16, behavior: "smooth" });
  const input = document.getElementById("seo-keyword") as HTMLInputElement | null;
  if (input && !input.value) input.focus({ preventScroll: true });
}

/** Tóm tắt điểm SEO đặt cạnh nút Xuất bản. Bấm vào thì cuộn tới danh sách chi tiết. */
export function SeoSummary({ report }: { report: SeoReport }) {
  const label = scoreLabel(report.score);
  const c = counts(report);
  return (
    <button
      type="button"
      onClick={showPanel}
      className="flex items-center gap-2.5 rounded-full border border-line bg-bg py-1.5 pl-1.5 pr-3.5 text-left hover:border-brand/40"
      title="Xem chi tiết kiểm tra SEO"
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${DOT[label.status]}`}>
        {report.score}
      </span>
      <span className="leading-tight">
        <span className="block text-[12px] font-semibold text-ink">
          SEO: <span className={TEXT[label.status]}>{label.text}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
          {(["bad", "ok", "good"] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1">
              <span className={`h-2 w-2 rounded-full ${DOT[s]}`} aria-hidden />
              {c[s]}
              <span className="sr-only">{LABEL[s]}</span>
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}

/** Ô từ khoá chính + danh sách chấm xanh/cam/đỏ. Chỉ là gợi ý, không chặn lưu bài. */
export function SeoChecklist({
  report,
  keyword,
  onKeywordChange,
}: {
  report: SeoReport;
  keyword: string;
  onKeywordChange: (v: string) => void;
}) {
  const label = scoreLabel(report.score);
  const checks = [...report.checks].sort((a, b) => ORDER[a.status] - ORDER[b.status]);

  return (
    <section id={SEO_PANEL_ID}>
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="font-display text-[15px] font-semibold text-ink">Kiểm tra SEO</h4>
        <span className={`text-[13px] font-semibold ${TEXT[label.status]}`}>
          {report.score}/100 · {label.text}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${DOT[label.status]}`} style={{ width: `${Math.max(report.score, 3)}%` }} />
      </div>

      <label className="mt-4 block text-sm font-medium text-ink" htmlFor="seo-keyword">
        Từ khoá chính
      </label>
      <input
        id="seo-keyword"
        className={FIELD}
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        placeholder="VD: gạo ST25 Thái Bình"
      />
      <p className="mt-1 text-[12px] text-muted">Cụm từ khách hay gõ trên Google mà bạn muốn bài này hiện lên.</p>

      <ul className="mt-4 space-y-2.5">
        {checks.map((c) => (
          <li key={c.id} className="flex gap-2.5 text-[13px] leading-snug text-ink">
            <span className={`mt-[5px] h-2.5 w-2.5 shrink-0 rounded-full ${DOT[c.status]}`} aria-hidden />
            <span>
              <span className="sr-only">{LABEL[c.status]}: </span>
              {c.text}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 rounded-lg bg-bg px-3 py-2 text-[12px] text-muted">
        Đây chỉ là gợi ý. Chưa đạt hết vẫn bấm lưu, xuất bản bình thường.
      </p>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Field } from "@/components/admin/ui";
import { scoreLabel, scoreSeo, type SeoInput, type SeoReport, type SeoStatus } from "@/lib/seo-score";

const LABEL: Record<SeoStatus, string> = { good: "Đạt", ok: "Nên sửa", bad: "Cần sửa" };
const ORDER: Record<SeoStatus, number> = { bad: 0, ok: 1, good: 2 };

/** Chấm điểm lại sau khi người soạn ngừng gõ một chút, đỡ giật khi bài dài. */
export function useSeoReport(input: SeoInput, delay = 300): SeoReport {
  const key = JSON.stringify(input);
  const [debounced, setDebounced] = useState(key);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(key), delay);
    return () => clearTimeout(t);
  }, [key, delay]);
  return useMemo(() => scoreSeo(JSON.parse(debounced) as SeoInput), [debounced]);
}

/** Ô từ khoá chính và danh sách chấm xanh, cam, đỏ. Chỉ là gợi ý, không chặn lưu bài. */
export function SeoChecklist({ report, keyword, onKeyword }: { report: SeoReport; keyword: string; onKeyword: (v: string) => void }) {
  const label = scoreLabel(report.score);
  const checks = [...report.checks].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  return (
    <section className="ad-seochk">
      <h2 className="ad-h3">Kiểm tra SEO</h2>
      <div className="ad-seochk-h"><b className={label.status}>{report.score}<small>/100</small></b><span>{label.text}</span></div>
      <span className="ad-seochk-bar" aria-hidden="true"><i className={label.status} style={{ width: `${Math.max(report.score, 3)}%` }} /></span>
      <Field label="Từ khoá chính" value={keyword} maxLength={80} placeholder="Ví dụ: gạo ST25 Thái Bình" hint="Cụm từ khách hay gõ trên Google mà bạn muốn bài này hiện lên." onChange={(e) => onKeyword(e.target.value)} />
      <ul>{checks.map((c) => <li key={c.id}><i className={c.status} aria-hidden="true" /><span><span className="sr">{LABEL[c.status]}: </span>{c.text}</span></li>)}</ul>
      <span className="ad-hint">Đây là gợi ý. Chưa đạt hết vẫn đăng bài bình thường.</span>
    </section>
  );
}

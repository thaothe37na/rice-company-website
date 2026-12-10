"use client";

import { useRef, useState } from "react";
import ArticleBody from "@/components/content/article-body";
import { useFilePick, useUpload } from "@/components/admin/ui";

/** Ô soạn chữ nhiều đoạn: nút định dạng chèn ký hiệu Markdown quanh chữ đang chọn, có xem trước. */
export default function Rte({ id, label, value, onChange, alt, placeholder, max, big, onBusy }: {
  id: string; label: string; value: string; onChange: (v: string) => void; alt: string; placeholder: string; max: number; big?: boolean; onBusy?: (b: boolean) => void;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const latest = useRef(value);
  latest.current = value;
  const [see, setSee] = useState(false);
  const up = useUpload();

  const insert = (make: (s: string) => string, def = "") => {
    const el = ta.current;
    const v = latest.current;
    const [a, b] = el ? [el.selectionStart, el.selectionEnd] : [v.length, v.length];
    const out = make(v.slice(a, b) || def);
    onChange(v.slice(0, a) + out + v.slice(b));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(a + out.length, a + out.length);
    });
  };
  const pick = useFilePick(async (files) => {
    onBusy?.(true);
    await up.send(files.slice(0, 1), "image", (url) => insert(() => `\n\n![${alt.trim().replace(/[[\]]/g, "") || "Ảnh minh hoạ"}](${url})\n\n`));
    onBusy?.(false);
  });
  const link = () => {
    const href = window.prompt("Dán đường dẫn (bắt đầu bằng / hoặc https://)", "https://")?.trim();
    if (href && href !== "https://") insert((s) => `[${s}](${href.replace(/[\s()]/g, encodeURIComponent)})`, "chữ có link");
  };
  return (
    <div className="ad-field span2">
      <span id={`${id}-l`}>{label}</span>
      <div className={`ad-rte${big ? " big" : ""}`}>
        <div className="ad-rte-bar" role="toolbar" aria-label="Định dạng">
          {!see && <>
            <button type="button" aria-label="In đậm" onClick={() => insert((s) => `**${s}**`, "chữ đậm")}><b>B</b></button>
            <button type="button" aria-label="In nghiêng" onClick={() => insert((s) => `_${s}_`, "chữ nghiêng")}><i>I</i></button>
            <button type="button" onClick={() => insert((s) => `\n\n## ${s}\n\n`, "Tiêu đề")}>Tiêu đề</button>
            <button type="button" onClick={() => insert((s) => `\n${s.split("\n").map((l) => `- ${l}`).join("\n")}\n`, "Ý thứ nhất")}>Danh sách</button>
            {big && <button type="button" onClick={() => insert((s) => `\n\n> ${s.replace(/\n+/g, " ")}\n\n`, "Câu trích dẫn")}>Trích dẫn</button>}
            <button type="button" onClick={link}>Link</button>
            <button type="button" onClick={pick.open} disabled={up.busy}>{up.busy ? "Đang tải…" : "Ảnh"}</button>
          </>}
          <button type="button" className="ad-rte-see" aria-pressed={see} onClick={() => setSee(!see)}>{see ? "Soạn tiếp" : "Xem trước"}</button>
        </div>
        <textarea id={id} ref={ta} hidden={see} aria-labelledby={`${id}-l`} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        {see && <div className="ad-rte-prev ct-prose">{value.trim() ? <ArticleBody>{value}</ArticleBody> : <p className="muted">Chưa có nội dung.</p>}</div>}
      </div>
      {pick.input}
    </div>
  );
}

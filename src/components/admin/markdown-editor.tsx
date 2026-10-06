"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

export default function MarkdownEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (md: string) => void;
}) {
  return (
    <div data-color-mode="light">
      <MDEditor
        value={value}
        onChange={(v) => onChange(v ?? "")}
        height={340}
        preview="live"
        textareaProps={{ placeholder: "Viết nội dung bài… (hỗ trợ Markdown: ## tiêu đề, **đậm**, - gạch đầu dòng, ảnh…)" }}
      />
    </div>
  );
}

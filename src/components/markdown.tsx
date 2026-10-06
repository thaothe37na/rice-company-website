import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Render nội dung markdown của bài viết (server component). */
export default function Markdown({ content, className }: { content: string; className?: string }) {
  return (
    <div className={`rich-content ${className ?? ""}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

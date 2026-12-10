import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Thân bài Markdown. Tiêu đề bài đã là h1 nên "#" trong bài hạ xuống h2; ảnh đứng riêng một dòng thành figure có chú thích. */
export default function ArticleBody({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h2>{children}</h2>,
        p: ({ node, children }) => (node?.children.length === 1 && node.children[0].type === "element" && node.children[0].tagName === "img" ? <>{children}</> : <p>{children}</p>),
        img: ({ src, alt, title }) => <figure><img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />{title && <figcaption>{title}</figcaption>}</figure>,
      }}
    >{children}</ReactMarkdown>
  );
}

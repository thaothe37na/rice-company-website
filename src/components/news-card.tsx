import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import type { Post } from "@/content/news";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}/${m}/${y}` : iso;
}

export default function NewsCard({ post }: { post: Post }) {
  return (
    <div className="reveal">
      <Link
        href={`/tin-tuc/${post.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-1"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#E9DFC6] to-[#DCE4C2]">
          {post.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.image}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-brand/50">
              <Newspaper className="h-10 w-10" />
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-semibold text-brand">
            {post.category}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <time className="text-[12px] text-muted">{formatDate(post.date)}</time>
          <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
            {post.title}
          </h3>
          <p className="mt-2 flex-1 text-[14px] text-muted">{post.excerpt}</p>
          <span className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-brand">
            Đọc bài
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </div>
  );
}

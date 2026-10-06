import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import NewsCard from "@/components/news-card";
import { categories } from "@/content/news";
import { readNews } from "@/lib/news";

export const metadata: Metadata = {
  alternates: { canonical: "/tin-tuc" },
  title: "Tin tức — Giá lúa gạo, dịch bệnh, xuất khẩu | Lam Sơn Thái Bình",
  description:
    "Cập nhật giá lúa gạo theo tuần, phòng trừ dịch bệnh trên lúa, thị trường xuất khẩu gạo và hoạt động của Lam Sơn Thái Bình (LATEXCO).",
};

function FilterPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "rounded-full bg-brand px-4 py-2 text-[14px] font-semibold text-white"
          : "rounded-full border border-line bg-surface px-4 py-2 text-[14px] font-medium text-ink transition-colors hover:border-brand/40 hover:text-brand"
      }
    >
      {children}
    </Link>
  );
}

export default async function NewsIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const posts = await readNews();
  const raw = params["danh-muc"];
  const active = typeof raw === "string" && categories.includes(raw) ? raw : undefined;
  const shown = active ? posts.filter((p) => p.category === active) : posts;

  return (
    <main>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Newspaper className="h-4 w-4" /> Tin tức
          </p>
          <h1 className="reveal mt-4 max-w-[22ch] font-display text-[clamp(2.25rem,1.4rem+4vw,3.75rem)] font-semibold text-ink">
            Giá lúa, mùa vụ và chuyện nhà máy
          </h1>
          <p className="reveal mt-4 max-w-[58ch] text-[16px] text-muted md:text-[17px]">
            Cập nhật ngắn, có việc đang làm: giá thu mua theo vùng, dịch bệnh cần lưu ý, thị
            trường xuất khẩu và hoạt động tại Lam Sơn Thái Bình.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-8 md:py-16">
          <div className="reveal flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <nav aria-label="Lọc theo danh mục" className="flex flex-wrap gap-2">
              <FilterPill href="/tin-tuc" active={!active}>
                Tất cả
              </FilterPill>
              {categories.map((c) => (
                <FilterPill
                  key={c}
                  href={`/tin-tuc?danh-muc=${encodeURIComponent(c)}`}
                  active={active === c}
                >
                  {c}
                </FilterPill>
              ))}
            </nav>
            <p className="text-[13px] text-muted">{shown.length} bài viết</p>
          </div>

          {shown.length === 0 ? (
            <p className="reveal mt-10 rounded-[var(--radius-card)] border border-dashed border-line bg-surface p-8 text-center text-[15px] text-muted">
              Chưa có bài trong danh mục này.{" "}
              <Link href="/tin-tuc" className="font-semibold text-brand hover:underline">
                Xem tất cả bài viết
              </Link>
            </p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <NewsCard key={p.slug} post={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

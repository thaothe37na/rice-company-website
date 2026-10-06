import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import SectionHeading from "@/components/section-heading";
import NewsCard from "@/components/news-card";
import { readNews } from "@/lib/news";

export default async function LatestNews() {
  const latest = (await readNews()).slice(0, 3);
  return (
    <section id="tin-tuc" className="bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
        <SectionHeading
          eyebrow="Tin tức"
          icon={<Newspaper className="h-4 w-4" />}
          title="Giá lúa gạo, dịch bệnh, xuất khẩu"
          action={
            <Link
              href="/tin-tuc"
              className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand transition-all hover:gap-3"
            >
              Xem tin tức <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {latest.map((p) => (
            <NewsCard key={p.slug} post={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, QrCode, Wheat } from "lucide-react";
import { groups } from "@/content/products";

export default function FeaturedProducts() {
  return (
    <section id="san-pham" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
      <div className="reveal flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
            <Wheat className="h-4 w-4" /> Bộ sản phẩm
          </p>
          <h2 className="mt-3 font-display text-[clamp(2rem,1.2rem+3vw,3.1rem)] font-semibold text-ink">
            Ba dòng gạo, một chuẩn chất lượng
          </h2>
        </div>
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand hover:gap-3 transition-all"
        >
          Xem tất cả sản phẩm <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <Link
            key={g.slug}
            href={`/san-pham/${g.slug}`}
            className="reveal group overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-1"
          >
            <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${g.tone}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.image}
                alt={g.name}
                width={1200}
                height={900}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold600">
                {g.tagline}
              </span>
            </div>
            <div className="p-6">
              <h3 className="font-display text-xl font-semibold text-ink">{g.name}</h3>
              <p className="mt-2 text-[14px] text-muted">{g.desc}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-dashed border-line pt-4 text-[13px] font-semibold text-brand">
                <QrCode className="h-4 w-4" /> Có mã quét truy xuất
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

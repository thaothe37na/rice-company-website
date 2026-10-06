import Link from "next/link";
import { ArrowRight, QrCode, Wheat } from "lucide-react";
import { groupBySlug, type Product } from "@/content/products";

export default function ProductCard({ product }: { product: Product }) {
  const group = groupBySlug(product.group);
  const tone = group?.tone ?? "from-[#E9DFC6] to-[#F7EFDC]";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-1">
      <div className={`relative grid h-44 place-items-center overflow-hidden bg-gradient-to-br ${tone}`}>
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <Wheat className="h-12 w-12 text-brand/80" strokeWidth={1.4} />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold600">
          {product.tagline}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold text-ink">{product.name}</h3>
        <p className="mt-2 text-[14px] text-muted">{product.desc}</p>
        <div className="mt-4 flex-1" />
        <div className="flex items-center gap-2 border-t border-dashed border-line pt-4 text-[13px] font-semibold text-brand">
          <QrCode className="h-4 w-4" /> Có mã quét truy xuất
        </div>
        <Link
          href={`/san-pham/${product.slug}`}
          className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-brand transition-all hover:gap-3"
        >
          Xem chi tiết <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

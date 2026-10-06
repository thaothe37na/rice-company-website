import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LayoutGrid, Phone, Wheat } from "lucide-react";
import ProductCard from "@/components/product-card";
import SectionHeading from "@/components/section-heading";
import { groups } from "@/content/products";
import { readProducts } from "@/lib/products";
import { readSettings } from "@/lib/settings";

export const metadata: Metadata = {
  alternates: { canonical: "/san-pham" },
  title: "Sản phẩm — Gạo cao cấp, gạo bếp ăn, gạo làm hàng | Lam Sơn Thái Bình",
  description:
    "Ba dòng gạo Lam Sơn Thái Bình: gạo ăn cao cấp chuyển đổi hữu cơ (ST25, Ngọc Nương 9, Đài thơm 8), gạo cho bếp ăn tập thể và gạo làm hàng cho nhà phân phối. Đóng bao từ 5kg đến 50kg, có mã QR truy xuất.",
};

export default async function SanPhamPage() {
  const [products, settings] = await Promise.all([readProducts(), readSettings()]);
  const inGroup = (slug: string) => products.filter((p) => p.group === slug);

  return (
    <main>
      {/* Hero + lọc nhanh theo nhóm */}
      <section className="border-b border-line bg-gradient-to-b from-surface2 to-bg">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
            <Wheat className="h-4 w-4" /> Bộ sản phẩm
          </p>
          <h1 className="reveal mt-3 max-w-[22ch] font-display text-[clamp(2.2rem,1.4rem+3.4vw,3.6rem)] font-semibold text-ink">
            Ba dòng gạo, chọn theo cách bạn dùng
          </h1>
          <p className="reveal mt-4 max-w-[62ch] text-[15px] text-muted md:text-[16px]">
            Ăn cao cấp, nấu bếp tập thể hay làm hàng phân phối — mỗi dòng một quy cách đóng bao và
            một mức giá riêng. Bấm vào nhóm để xem từng loại gạo.
          </p>

          <div className="reveal mt-8 flex flex-wrap gap-3">
            {groups.map((group) => (
              <a
                key={group.slug}
                href={`#${group.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-semibold text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white"
              >
                {group.name}
                <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand">
                  {inGroup(group.slug).length}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Mỗi nhóm một section, gắn anchor để header/filter nhảy tới */}
      {groups.map((group) => (
        <section key={group.slug} id={group.slug} className="scroll-mt-24 border-b border-line">
          <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
            <SectionHeading
              eyebrow={group.tagline}
              icon={<Wheat className="h-4 w-4" />}
              title={group.name}
              lead={group.desc}
              action={
                <Link
                  href={`/san-pham/${group.slug}`}
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand transition-all hover:gap-3"
                >
                  Xem cả nhóm <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <div className="reveal mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {inGroup(group.slug).map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* CTA cuối trang */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-center md:px-8 md:py-20">
          <div className="reveal">
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold">
              <LayoutGrid className="h-4 w-4" /> Báo giá sỉ
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.7rem,1.2rem+2vw,2.5rem)] font-semibold">
              Cần bảng giá theo số lượng?
            </h2>
            <p className="mt-3 max-w-[56ch] text-[15px] text-white/75">
              Gửi số lượng và loại gạo cần lấy, đội ngũ Lam Sơn báo giá trong ngày và giao tận kho
              theo thỏa thuận.
            </p>
          </div>
          <div className="reveal flex flex-wrap gap-3">
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-[#2A2107] transition-transform hover:-translate-y-0.5"
            >
              Nhận báo giá <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={settings.phoneHref}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white/60"
            >
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  Cog,
  Factory,
  Phone,
  Sparkles,
  Truck,
  Wheat,
} from "lucide-react";
import SectionHeading from "@/components/section-heading";
import { readContent } from "@/lib/content";
import { site } from "@/content/site";

export const metadata: Metadata = {
  alternates: { canonical: "/dich-vu" },
  title: "Dịch vụ — Xay xát, đánh bóng, bột thô & cung ứng gạo sỉ | Lam Sơn Thái Bình",
  description:
    "Xay xát & gia công theo hợp đồng, đánh bóng gạo, sản xuất bột thô, cung ứng gạo sỉ và chương trình khuyến mãi cho đại lý. Báo giá trong ngày cùng LATEXCO.",
};

const ICONS = [Cog, Sparkles, Wheat, Truck, BadgePercent];

export default async function ServicesPage() {
  const { services } = await readContent();
  return (
    <main>
      {/* 1. Hero */}
      <section>
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Factory className="h-4 w-4" /> Dịch vụ · LATEXCO
          </p>
          <h1 className="reveal mt-4 max-w-[22ch] font-display text-[clamp(2.25rem,1.4rem+4vw,4rem)] font-semibold text-ink">
            Một nhà máy, làm trọn nhiều việc cho đối tác
          </h1>
          <p className="reveal mt-5 max-w-[58ch] text-[17px] text-muted">
            Xay xát gia công, đánh bóng, sản xuất bột thô và cung ứng gạo sỉ — báo giá theo sản
            lượng, hợp đồng rõ ràng, giao đúng hẹn từ nhà máy tại Xuân Động.
          </p>
        </div>

        {/* Dải signature */}
        <div className="border-y border-line bg-surface2/60">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4 text-[13px] font-semibold text-brand md:px-8">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent-red" /> Nhận lúa gia công
            </span>
            <span className="text-muted">Báo giá trong ngày · Giao tận kho</span>
          </div>
        </div>
      </section>

      {/* 2. Danh sách dịch vụ */}
      <section>
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Dịch vụ"
            icon={<Cog className="h-4 w-4" />}
            title={services.heading}
            lead={services.lead}
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.items.map((s, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <article
                  key={s.title}
                  className="reveal flex flex-col rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-surface2 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold600">
                      {s.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 flex-1 text-[14px] text-muted">{s.desc}</p>
                  <Link
                    href="/lien-he"
                    className="mt-5 inline-flex items-center gap-2 border-t border-dashed border-line pt-4 text-[14px] font-semibold text-brand transition-all hover:gap-3"
                  >
                    Nhận báo giá <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>
          <p className="mt-6 text-[13px] text-muted">
            * Chính sách giá và chương trình ưu đãi theo từng thời điểm — liên hệ để nhận bảng giá mới nhất.
          </p>
        </div>
      </section>

      {/* 3. CTA band */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-8 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
          <div className="reveal">
            <h2 className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,2.75rem)] font-semibold">
              Có lúa cần gia công, hoặc cần nguồn gạo ổn định?
            </h2>
            <p className="mt-3 max-w-[52ch] text-[15px] text-white/75">
              Gửi sản lượng và quy cách — Lam Sơn báo giá trong ngày làm việc.
            </p>
          </div>
          <div className="reveal flex flex-wrap gap-3 md:justify-end">
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:-translate-y-0.5 hover:bg-gold600"
            >
              Nhận báo giá <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={site.hotlineHref}
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-white/40 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> {site.hotline}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

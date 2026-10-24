import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import SectionHeading from "@/components/section-heading";
import { readContent } from "@/lib/content";

export default async function AboutTeaser() {
  const { about } = await readContent();

  return (
    <section id="gioi-thieu" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
      <div className="grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="reveal relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#E9DFC6] shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nha-may-xay-xat.webp"
              alt="Dây chuyền xay xát tại nhà máy Lam Sơn Thái Bình"
              width={1200}
              height={900}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-4 left-4 rounded-xl bg-brand px-4 py-3 text-white shadow-lg">
              <p className="font-display text-3xl font-bold leading-none">30</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/80">năm · từ 1996</p>
            </div>
          </div>
        </div>
        <div className="md:col-span-7">
          <SectionHeading
            eyebrow="Về chúng tôi"
            icon={<Building2 className="h-4 w-4" />}
            title={about.title}
            lead={about.lead}
          />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {about.points.map((t) => (
              <li key={t} className="reveal flex gap-3 text-[14px] text-muted">
                <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-gold" /> {t}
              </li>
            ))}
          </ul>
          <Link
            href="/gioi-thieu"
            className="mt-10 inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            Câu chuyện 30 năm <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

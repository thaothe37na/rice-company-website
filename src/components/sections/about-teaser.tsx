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
          <div className="reveal grid aspect-[4/3] place-items-center rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#E9DFC6] to-[#F7EFDC] shadow-[var(--shadow-soft)]">
            <span className="font-display text-[7rem] font-bold leading-none text-brand/25">30</span>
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

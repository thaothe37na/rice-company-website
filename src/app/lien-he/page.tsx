import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Clock,
  Facebook,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  ReceiptText,
} from "lucide-react";
import ContactForm from "@/components/contact-form";
import MapEmbed from "@/components/map-embed";
import { site } from "@/content/site";
import { readSettings } from "@/lib/settings";

export const metadata: Metadata = {
  alternates: { canonical: "/lien-he" },
  title: `Liên hệ — Báo giá gạo sỉ | ${site.brand}`,
  description: `Liên hệ ${site.brand} (${site.latin}): hotline ${site.hotline}, điện thoại ${site.phone}, email ${site.email}. Địa chỉ: ${site.address}.`,
};

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-brand/10 text-brand">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        <p className="mt-0.5 text-[15px] text-ink">{children}</p>
      </div>
    </li>
  );
}

export default async function ContactPage() {
  const s = await readSettings();
  return (
    <main>
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Phone className="h-4 w-4" /> Liên hệ
          </p>
          <h1 className="reveal mt-4 max-w-[22ch] font-display text-[clamp(2.25rem,1.4rem+4vw,3.75rem)] font-semibold text-ink">
            Gọi một cuộc, hoặc để lại số
          </h1>
          <p className="reveal mt-4 max-w-[58ch] text-[16px] text-muted md:text-[17px]">
            Báo giá gạo sỉ, chính sách đại lý, hồ sơ năng lực — anh chị liên hệ trực tiếp hoặc
            để lại số, đội ngũ gọi lại trong giờ làm việc.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-[1280px] items-start gap-10 px-5 py-12 md:grid-cols-12 md:gap-12 md:px-8 md:py-16">
          <div className="space-y-6 md:col-span-5">
            <div className="reveal rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] md:p-7">
              <h2 className="font-display text-xl font-semibold text-ink">Thông tin liên hệ</h2>
              <ul className="mt-5 space-y-4">
                <InfoRow icon={<MapPin className="h-5 w-5" />} label="Địa chỉ">
                  {s.address}
                </InfoRow>
                <InfoRow icon={<Phone className="h-5 w-5" />} label="Điện thoại">
                  <a href={s.phoneHref} className="font-medium hover:text-brand">
                    {s.phone}
                  </a>
                </InfoRow>
                <InfoRow icon={<PhoneCall className="h-5 w-5" />} label="Hotline báo giá nhanh">
                  <a href={s.hotlineHref} className="font-semibold text-brand hover:underline">
                    {s.hotline}
                  </a>
                </InfoRow>
                <InfoRow icon={<Mail className="h-5 w-5" />} label="Email">
                  <a href={`mailto:${s.email}`} className="break-all font-medium hover:text-brand">
                    {s.email}
                  </a>
                </InfoRow>
                <InfoRow icon={<ReceiptText className="h-5 w-5" />} label="Mã số thuế">
                  {s.taxId}
                </InfoRow>
                <InfoRow icon={<Clock className="h-5 w-5" />} label="Giờ làm việc">
                  {s.hours}
                </InfoRow>
              </ul>
            </div>

            <div className="reveal flex flex-wrap gap-3">
              <a
                href={s.zalo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Chat Zalo
              </a>
              <a
                href={s.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <Facebook className="h-4 w-4 text-brand" /> Facebook
              </a>
            </div>

            <div className="reveal">
              <MapEmbed />
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="reveal">
              <h2 className="font-display text-xl font-semibold text-ink">
                Gửi yêu cầu báo giá
              </h2>
              <p className="mt-1 max-w-[52ch] text-[14px] text-muted">
                Điền tên và số điện thoại, chúng tôi gọi lại trong giờ làm việc. Không cần
                viết dài.
              </p>
              <div className="mt-5">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

import { MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact-form";
import MapEmbed from "@/components/map-embed";
import { readSettings } from "@/lib/settings";

export default async function ContactCta() {
  const s = await readSettings();
  return (
    <section id="lien-he" className="bg-bg">
      <div className="mx-auto grid max-w-[1280px] items-start gap-12 px-5 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <div className="md:col-span-5">
          <p className="reveal text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
            Nhận báo giá
          </p>
          <h2 className="reveal mt-3 font-display text-[clamp(2rem,1.2rem+3vw,3.1rem)] font-semibold text-ink">
            Để lại số — báo giá trong ngày
          </h2>
          <p className="reveal mt-4 max-w-[46ch] text-[15px] text-muted">
            Cho chúng tôi biết nhu cầu, đội ngũ sẽ liên hệ báo giá gạo sỉ và chính sách đại lý.
          </p>

          <div className="reveal mt-8 space-y-4 text-[15px]">
            <a
              href={s.phoneHref}
              className="flex items-center gap-3 font-semibold text-brand transition-transform hover:-translate-y-0.5"
            >
              <Phone className="h-5 w-5" /> {s.phone}
            </a>
            <p className="flex items-start gap-3 text-muted">
              <MapPin className="mt-0.5 h-5 w-5 flex-none text-brand" /> {s.address}
            </p>
          </div>

          <div className="reveal mt-8">
            <MapEmbed />
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="reveal">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

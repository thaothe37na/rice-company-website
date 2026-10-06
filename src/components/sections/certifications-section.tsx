import { Award, FileCheck2, FlaskConical, MapPinned } from "lucide-react";
import SectionHeading from "@/components/section-heading";
import { readContent } from "@/lib/content";

const ICONS = [Award, FileCheck2, FlaskConical, MapPinned];

export default async function CertificationsSection() {
  const { certifications } = await readContent();

  return (
    <section id="chung-nhan" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
      <SectionHeading
        eyebrow="Chứng nhận & năng lực"
        icon={<Award className="h-4 w-4" />}
        title="Cam kết có giấy tờ, không nói suông"
        lead="Hồ sơ năng lực và chứng nhận sẵn sàng cho nhà phân phối, bếp ăn và đối tác kiểm tra."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {certifications.map((c, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <div
              key={c.name}
              className="reveal rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{c.name}</h3>
              <p className="mt-1 text-[14px] text-muted">{c.note}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-[13px] text-muted">
        * Hình ảnh/file chứng nhận sẽ được cập nhật khi khách hàng gửi hồ sơ.
      </p>
    </section>
  );
}

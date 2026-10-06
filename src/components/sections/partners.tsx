import { Handshake } from "lucide-react";
import SectionHeading from "@/components/section-heading";
import { readContent } from "@/lib/content";

export default async function Partners() {
  const { partners } = await readContent();

  return (
    <section id="doi-tac" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24">
      <SectionHeading
        eyebrow="Đối tác & khách tiêu biểu"
        icon={<Handshake className="h-4 w-4" />}
        title="Được tin dùng trong chuỗi cung ứng"
        lead="Nhà phân phối, bếp ăn tập thể, hệ thống siêu thị và đối tác xuất khẩu. (Tên thật sẽ cập nhật theo hồ sơ KH.)"
      />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {partners.map((p) => (
          <div
            key={p}
            className="reveal grid h-24 place-items-center rounded-[var(--radius-card)] border border-line bg-surface px-4 text-center text-[13px] font-semibold text-muted"
          >
            {p}
          </div>
        ))}
      </div>
    </section>
  );
}

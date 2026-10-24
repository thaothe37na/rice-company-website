import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import SectionHeading from "@/components/section-heading";

const STEPS = [
  { n: "01", t: "Vùng nguyên liệu", d: "Liên kết đại điền, chỉ dẫn địa lý theo vùng trồng." },
  { n: "02", t: "Xay xát & đánh bóng", d: "Nhà máy riêng, quy trình khép kín, kiểm soát tạp chất." },
  { n: "03", t: "Sản xuất bột thô", d: "Đa dạng hoá sản phẩm từ hạt lúa." },
  { n: "04", t: "Truy xuất & giao hàng", d: "Mã QR từng lô, giao tận kho cho đại lý." },
];

export default function RegionProcess() {
  return (
    <section id="vung-trong" className="bg-surface">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <div className="md:col-span-6">
          <SectionHeading
            eyebrow="Vùng trồng & quy trình"
            icon={<Sprout className="h-4 w-4" />}
            title="Từ đại điền tới bao gạo, một dòng chảy khép kín"
            lead="Gạo lớn lên ở vùng nguyên liệu có chỉ dẫn địa lý, rồi đi thẳng qua nhà máy của công ty — không qua trung gian."
          />
          <ol className="mt-10 space-y-6">
            {STEPS.map((s) => (
              <li key={s.n} className="reveal flex gap-5">
                <span className="font-display text-2xl font-bold text-gold">{s.n}</span>
                <div>
                  <p className="font-semibold text-ink">{s.t}</p>
                  <p className="text-[14px] text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/gioi-thieu"
            className="mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-brand transition-all hover:gap-3"
          >
            Tìm hiểu về công ty <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="md:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#EAF0DC] shadow-[var(--shadow-soft)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/vung-trong-nha-may.webp"
              alt="Nhà máy Lam Sơn nằm giữa vùng lúa nguyên liệu Thái Bình"
              width={1000}
              height={1000}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-line bg-surface/95 p-4 text-[13px] font-semibold text-brand backdrop-blur">
              Đại điền · Nhà máy riêng · Dây chuyền khép kín
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

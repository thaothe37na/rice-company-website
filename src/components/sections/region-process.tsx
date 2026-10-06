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

        {/* Mockup bản đồ vùng trồng — thay bằng bản đồ thật khi KH gửi */}
        <div className="md:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#EAF0DC] to-[#F6F1E2] shadow-[var(--shadow-soft)]">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 400" aria-hidden>
              <defs>
                <pattern id="grain" width="26" height="26" patternUnits="userSpaceOnUse">
                  <path d="M13 3v20M6 10l7-7 7 7" stroke="#1E5138" strokeWidth="1" opacity="0.12" fill="none" />
                </pattern>
              </defs>
              <rect width="400" height="400" fill="url(#grain)" />
              <path
                d="M40 300 C 120 250, 160 180, 250 150 S 360 90, 370 60"
                stroke="#1E5138"
                strokeWidth="2"
                strokeDasharray="6 6"
                fill="none"
                opacity="0.5"
              />
              {[
                [70, 290],
                [150, 220],
                [250, 150],
                [350, 80],
              ].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="9" fill="#D9A441" />
                  <circle cx={x} cy={y} r="3.5" fill="#1E5138" />
                </g>
              ))}
            </svg>
            <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-line bg-surface/95 p-4 text-[13px] font-semibold text-brand backdrop-blur">
              Đại điền · Vùng trồng liên kết · Chỉ dẫn địa lý
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

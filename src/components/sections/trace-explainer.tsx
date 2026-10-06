import Link from "next/link";
import { QrCode, ScanLine, ShieldCheck, Sprout } from "lucide-react";
import SectionHeading from "@/components/section-heading";

const FACTS = [
  { icon: <Sprout className="h-4 w-4" />, t: "Vùng trồng", d: "Đại điền & chỉ dẫn địa lý" },
  { icon: <ShieldCheck className="h-4 w-4" />, t: "Chứng nhận", d: "ATTP · tự công bố · kiểm nghiệm" },
  { icon: <ScanLine className="h-4 w-4" />, t: "Thời gian", d: "Ngày đóng gói theo lô" },
];

export default function TraceExplainer() {
  return (
    <section id="truy-xuat" className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <div className="md:col-span-6">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold">
            <QrCode className="h-4 w-4" /> Truy xuất nguồn gốc
          </p>
          <h2 className="reveal mt-3 font-display text-[clamp(2rem,1.2rem+3vw,3.1rem)] font-semibold">
            Mỗi bao gạo có một mã QR. Quét là biết gốc.
          </h2>
          <p className="reveal mt-4 max-w-[52ch] text-[15px] text-white/75">
            Không còn "gạo trôi nổi". Từng lô gắn với vùng trồng, ngày đóng gói và chứng nhận —
            minh bạch cho đại lý, bếp ăn và người tiêu dùng.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {FACTS.map((f) => (
              <li key={f.t} className="reveal rounded-xl border border-white/15 bg-white/5 p-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold/20 text-gold">
                  {f.icon}
                </span>
                <p className="mt-3 text-[14px] font-semibold">{f.t}</p>
                <p className="text-[13px] text-white/65">{f.d}</p>
              </li>
            ))}
          </ul>

          <Link
            href="/truy-xuat/LS-2026-0142"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-[#2A2107] transition-transform hover:-translate-y-0.5"
          >
            <ScanLine className="h-4 w-4" /> Thử quét một lô mẫu
          </Link>
        </div>

        <div className="md:col-span-6">
          <div className="reveal mx-auto w-full max-w-sm rounded-[var(--radius-card)] bg-surface p-6 text-ink shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 flex-none place-items-center rounded-xl border-2 border-brand text-brand">
                <QrCode className="h-11 w-11" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand">
                  ● Đã xác thực
                </span>
                <p className="mt-2 font-display text-lg font-semibold">Lô LS-2026-0142</p>
                <p className="text-[13px] text-muted">Gạo ST25 · Đại điền Đông Hưng</p>
              </div>
            </div>
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-muted">Ngày đóng gói</dt>
                <dd className="font-semibold">12/2025</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Vùng trồng</dt>
                <dd className="font-semibold">Đông Hưng</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Kiểm nghiệm</dt>
                <dd className="font-semibold">Đạt</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

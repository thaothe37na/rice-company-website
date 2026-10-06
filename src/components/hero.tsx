import { ArrowRight, Leaf, QrCode, ShieldCheck, Sprout } from "lucide-react";
import { readContent } from "@/lib/content";

function FieldMock() {
  // Mockup cánh đồng bằng CSS/SVG — thay bằng ảnh thật khi KH gửi.
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line shadow-[var(--shadow-soft)] aspect-[4/5] md:aspect-[4/5]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg,#F7EFDC 0%,#F1E5C9 40%,#DCE4C2 55%,#B7CE9A 72%,#8FB473 100%)",
        }}
      />
      {/* mặt trời */}
      <div className="absolute right-8 top-10 h-16 w-16 rounded-full bg-gold/70 blur-[2px]" />
      {/* hàng lúa */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[62%] w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        aria-hidden
      >
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 20 + i * 45;
          return (
            <g key={i} stroke="#3E6B48" strokeWidth="2" fill="none" opacity={0.55 + (i % 3) * 0.12}>
              <path d={`M${x} 300 C ${x - 6} 240, ${x + 6} 200, ${x} 150`} />
              {[0, 1, 2, 3].map((k) => (
                <ellipse
                  key={k}
                  cx={x + (k % 2 === 0 ? 7 : -7)}
                  cy={200 - k * 16}
                  rx="7"
                  ry="4"
                  fill="#D9A441"
                  stroke="none"
                  transform={`rotate(${k % 2 === 0 ? 24 : -24} ${x} ${200 - k * 16})`}
                />
              ))}
            </g>
          );
        })}
      </svg>

      {/* watermark 30 */}
      <span className="pointer-events-none absolute -bottom-6 left-4 font-display text-[9rem] font-bold leading-none text-white/25">
        30
      </span>

      {/* thẻ truy xuất nổi */}
      <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-line bg-surface/95 p-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 flex-none place-items-center rounded-lg border-2 border-brand text-brand">
            <QrCode className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand">
                ● Đã kiểm nghiệm
              </span>
            </div>
            <p className="mt-1 truncate text-[13px] font-semibold text-ink">
              Lô LS-2026-0142 · Đại điền Đông Hưng
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function Hero() {
  const c = await readContent();
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 px-5 pb-8 pt-12 md:grid-cols-12 md:gap-12 md:px-8 md:pb-14 md:pt-20">
        <div className="md:col-span-7">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Sprout className="h-4 w-4" /> Từ 1996 · LATEXCO
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,1.5rem+5vw,4.6rem)] font-semibold text-ink">
            {c.home.heroTitle}{" "}
            <span className="text-brand">{c.home.heroTitleAccent}</span>
          </h1>
          <p className="mt-5 max-w-[52ch] text-[17px] text-muted">{c.home.heroLede}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#lien-he"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-brand700"
            >
              {c.home.ctaPrimary} <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#lien-he"
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              {c.home.ctaSecondary}
            </a>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[13px] font-medium text-ink/75">
            <li className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-brand" /> Chuyển đổi hữu cơ
            </li>
            <li className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-brand" /> Truy xuất từng lô
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" /> Có kiểm nghiệm &amp; ATTP
            </li>
          </ul>
        </div>

        <div className="md:col-span-5">
          <FieldMock />
        </div>
      </div>

      {/* Dải signature: truy xuất */}
      <div className="border-y border-line bg-surface2/60">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4 text-[13px] font-semibold text-brand md:px-8">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent-red" /> Mỗi bao có mã QR
          </span>
          <span className="text-muted">
            Quét → ra vùng trồng · ngày đóng gói · chứng nhận
          </span>
        </div>
      </div>
    </section>
  );
}

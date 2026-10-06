import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  Info,
  Phone,
  QrCode,
  ShieldCheck,
  Sprout,
  Wheat,
  XCircle,
} from "lucide-react";
import { readProducts } from "@/lib/products";
import { readSettings } from "@/lib/settings";

type MaParams = { ma: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<MaParams>;
}): Promise<Metadata> {
  const { ma } = await params;
  const product = (await readProducts()).find((item) => item.trace === ma);

  return {
    title: `Truy xuất lô ${ma} | Lam Sơn Thái Bình`,
    alternates: { canonical: `/truy-xuat/${ma}` },
    description: product
      ? `Lô ${ma}: ${product.name}, vùng trồng ${product.origin}. Kết quả truy xuất nguồn gốc từ Lam Sơn Thái Bình.`
      : `Chưa tìm thấy mã truy xuất ${ma} trong hệ thống Lam Sơn Thái Bình.`,
  };
}

export default async function TruyXuatPage({ params }: { params: Promise<MaParams> }) {
  const { ma } = await params;
  const [products, settings] = await Promise.all([readProducts(), readSettings()]);
  const product = products.find((item) => item.trace === ma);

  return (
    <main>
      <section className="bg-gradient-to-b from-surface2 to-bg">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-3xl">
            <nav
              aria-label="Breadcrumb"
              className="reveal flex flex-wrap items-center gap-1.5 text-[13px] text-muted"
            >
              <Link href="/" className="transition-colors hover:text-brand">
                Trang chủ
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href="/san-pham" className="transition-colors hover:text-brand">
                Sản phẩm
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-ink">Truy xuất nguồn gốc</span>
            </nav>

            <p className="reveal mt-8 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
              <QrCode className="h-4 w-4" /> Truy xuất nguồn gốc
            </p>
            <h1 className="reveal mt-3 font-display text-[clamp(2rem,1.3rem+3vw,3.2rem)] font-semibold text-ink">
              Kết quả truy xuất
            </h1>
            <p className="reveal mt-3 text-[15px] text-muted md:text-[16px]">
              Đối chiếu mã in trên bao với dữ liệu lô do Lam Sơn Thái Bình cập nhật.
            </p>

            {product ? (
              /* ===== Tìm thấy mã ===== */
              <div className="reveal mt-10 overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-brand/5 px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.08em] text-brand">
                    <BadgeCheck className="h-4 w-4" /> Đã xác thực
                  </span>
                  <span className="text-[13px] font-semibold text-muted">Lô {ma}</span>
                </div>

                <div className="p-6 md:p-8">
                  <h2 className="font-display text-2xl font-semibold text-ink">{product.name}</h2>
                  <p className="mt-1 text-[14px] text-muted">{product.tagline}</p>

                  <dl className="mt-6 divide-y divide-line border-y border-line">
                    <div className="flex items-start justify-between gap-6 py-3.5">
                      <dt className="flex items-center gap-2 text-[14px] text-muted">
                        <QrCode className="h-4 w-4 text-brand" /> Mã lô
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-ink">{ma}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-3.5">
                      <dt className="flex items-center gap-2 text-[14px] text-muted">
                        <Wheat className="h-4 w-4 text-brand" /> Sản phẩm
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-ink">
                        {product.name}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-3.5">
                      <dt className="flex items-center gap-2 text-[14px] text-muted">
                        <Sprout className="h-4 w-4 text-brand" /> Vùng trồng
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-ink">
                        {product.origin}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-3.5">
                      <dt className="flex items-center gap-2 text-[14px] text-muted">
                        <CalendarDays className="h-4 w-4 text-brand" /> Ngày đóng gói
                      </dt>
                      <dd className="text-right text-[14px] font-semibold text-ink">12/2025</dd>
                    </div>
                    <div className="flex items-start justify-between gap-6 py-3.5">
                      <dt className="flex items-center gap-2 text-[14px] text-muted">
                        <ShieldCheck className="h-4 w-4 text-brand" /> Chứng nhận
                      </dt>
                      <dd className="flex flex-wrap justify-end gap-2">
                        {product.certifications.map((cert) => (
                          <span
                            key={cert}
                            className="rounded-full bg-brand/10 px-2.5 py-1 text-[12px] font-semibold text-brand"
                          >
                            {cert}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-6 flex items-start gap-2 rounded-xl bg-surface2/70 p-4 text-[13px] text-muted">
                    <Info className="mt-0.5 h-4 w-4 flex-none text-gold600" />
                    Dữ liệu truy xuất hiện là bản mẫu, đang chờ Lam Sơn Thái Bình xác nhận hồ sơ lô
                    trước khi công bố chính thức.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/lien-he"
                      className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                    >
                      Liên hệ về lô này <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/san-pham/${product.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:border-brand"
                    >
                      Xem chi tiết sản phẩm
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              /* ===== Không tìm thấy mã ===== */
              <div className="reveal mt-10 rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] md:p-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-red/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.08em] text-accent-red">
                  <XCircle className="h-4 w-4" /> Không tìm thấy mã
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                  Không tìm thấy mã truy xuất &quot;{ma}&quot;
                </h2>
                <p className="mt-3 text-[15px] text-muted">
                  Mã này chưa có trong hệ thống. Có thể một ký tự trên bao bị in lệch, hoặc lô mới
                  chưa được cập nhật dữ liệu. Bạn kiểm tra lại mã giúp, hoặc gọi hotline để Lam Sơn
                  đối chiếu.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/lien-he"
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                  >
                    Liên hệ kiểm tra mã <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={settings.hotlineHref}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:border-brand"
                  >
                    <Phone className="h-4 w-4" /> {settings.hotline}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

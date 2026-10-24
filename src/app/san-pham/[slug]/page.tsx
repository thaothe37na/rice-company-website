import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  LayoutGrid,
  Package,
  Phone,
  QrCode,
  ShieldCheck,
  Sprout,
  Wheat,
} from "lucide-react";
import JsonLd from "@/components/json-ld";
import ProductCard from "@/components/product-card";
import SectionHeading from "@/components/section-heading";
import { groupBySlug, groups, type Product, type ProductGroup } from "@/content/products";
import { getProductBySlug, getProductsByGroup, readProducts } from "@/lib/products";
import { readSettings, type Settings } from "@/lib/settings";
import { site } from "@/content/site";

/**
 * Một segment động phục vụ hai loại URL: /san-pham/[nhóm] và /san-pham/[slug sản phẩm].
 * Next.js không cho phép hai segment động khác tên ([nhom] và [slug]) nằm cùng cấp
 * (lỗi "You cannot use different slug names for the same dynamic path"), nên hai view
 * được gộp về đây và điều hướng theo dữ liệu. Không tách lại thành [nhom]/[slug] được.
 */

type SlugParams = { slug: string };

export async function generateStaticParams(): Promise<SlugParams[]> {
  const products = await readProducts();
  return [
    ...groups.map((group) => ({ slug: group.slug })),
    ...products.map((product) => ({ slug: product.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<SlugParams>;
}): Promise<Metadata> {
  const { slug } = await params;

  const group = groupBySlug(slug);
  if (group) {
    return pageMetadata({
      title: `${group.name} — ${group.tagline} | Lam Sơn Thái Bình`,
      description: group.desc,
      path: `/san-pham/${slug}`,
      image: group.image,
    });
  }

  const product = await getProductBySlug(slug);
  if (product) {
    return pageMetadata({
      seo: product.seo,
      title: `${product.name} — ${product.tagline} | Lam Sơn Thái Bình`,
      description: `${product.desc} Vùng trồng: ${product.origin}. Quy cách: ${product.specs.join(", ")}.`,
      path: `/san-pham/${slug}`,
      image: product.image,
    });
  }

  return { title: "Không tìm thấy sản phẩm | Lam Sơn Thái Bình" };
}

export default async function SanPhamSlugPage({ params }: { params: Promise<SlugParams> }) {
  const { slug } = await params;

  const group = groupBySlug(slug);
  if (group) {
    const items = await getProductsByGroup(group.slug);
    return <GroupListing group={group} items={items} />;
  }

  const product = await getProductBySlug(slug);
  if (product) {
    const [relatedAll, settings] = await Promise.all([
      getProductsByGroup(product.group),
      readSettings(),
    ]);
    const related = relatedAll.filter((item) => item.slug !== product.slug);
    return <ProductDetail product={product} related={related} settings={settings} />;
  }

  notFound();
}

/* ===== Nhóm sản phẩm (/san-pham/[nhóm]) ===== */

function GroupListing({ group, items }: { group: ProductGroup; items: Product[] }) {
  return (
    <main>
      <section className={`border-b border-line bg-gradient-to-br ${group.tone}`}>
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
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
            <span className="font-semibold text-ink">{group.name}</span>
          </nav>

          <p className="reveal mt-8 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
            <Wheat className="h-4 w-4" /> {group.tagline}
          </p>
          <h1 className="reveal mt-3 font-display text-[clamp(2.2rem,1.4rem+3.4vw,3.6rem)] font-semibold text-ink">
            {group.name}
          </h1>
          <p className="reveal mt-4 max-w-[62ch] text-[15px] text-muted md:text-[16px]">
            {group.desc}
          </p>
          <p className="reveal mt-6 text-[13px] font-semibold text-brand">
            {items.length} sản phẩm trong nhóm
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <div className="reveal grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>

          <Link
            href="/san-pham"
            className="reveal mt-12 inline-flex items-center gap-2 text-[15px] font-semibold text-brand transition-all hover:gap-3"
          >
            <ArrowLeft className="h-4 w-4" /> Xem tất cả sản phẩm
          </Link>
        </div>
      </section>
    </main>
  );
}

/* ===== Chi tiết sản phẩm (/san-pham/[slug]) ===== */

function ProductDetail({
  product,
  related,
  settings,
}: {
  product: Product;
  related: Product[];
  settings: Settings;
}) {
  const group = groupBySlug(product.group);
  if (!group) notFound();

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.desc,
    category: group.name,
    brand: { "@type": "Brand", name: site.brand },
    countryOfOrigin: "VN",
    url: `${site.url}/san-pham/${product.slug}`,
  };

  return (
    <main>
      <JsonLd data={productLd} />
      <section>
        <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 md:px-8 md:pb-28 md:pt-16">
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
            <Link href={`/san-pham/${group.slug}`} className="transition-colors hover:text-brand">
              {group.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-ink">{product.name}</span>
          </nav>

          <div className="mt-8 grid items-start gap-10 md:grid-cols-12 md:gap-12">
            {/* Ảnh sản phẩm (admin upload hoặc ảnh mặc định) — thiếu ảnh thì dùng mockup CSS */}
            <div className="reveal md:col-span-5">
              <div
                className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-br ${group.tone} shadow-[var(--shadow-soft)]`}
              >
                {product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <Wheat className="h-20 w-20 text-brand/80" strokeWidth={1.2} />
                )}
                <span className="absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold600">
                  {product.tagline}
                </span>
                {!product.image && (
                  <span className="absolute bottom-4 right-4 rounded-full bg-surface/80 px-3 py-1 text-[11px] font-medium text-muted">
                    Ảnh minh hoạ
                  </span>
                )}
              </div>
              {!product.image && (
                <p className="mt-3 text-[12px] text-muted">
                  Hình mockup — ảnh thật theo hồ sơ sản phẩm sẽ được cập nhật.
                </p>
              )}
            </div>

            {/* Thông tin sản phẩm */}
            <div className="md:col-span-7">
              <p className="reveal text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
                {product.tagline}
              </p>
              <h1 className="reveal mt-3 font-display text-[clamp(2rem,1.3rem+3vw,3.2rem)] font-semibold text-ink">
                {product.name}
              </h1>
              <p className="reveal mt-3 text-[15px] text-muted md:text-[16px]">{product.desc}</p>

              <div className="reveal mt-6 grid gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-soft)] sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Sprout className="mt-0.5 h-5 w-5 flex-none text-brand" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Vùng trồng
                    </p>
                    <p className="mt-0.5 text-[15px] font-semibold text-ink">{product.origin}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Wheat className="mt-0.5 h-5 w-5 flex-none text-brand" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Nhóm sản phẩm
                    </p>
                    <Link
                      href={`/san-pham/${group.slug}`}
                      className="mt-0.5 inline-block text-[15px] font-semibold text-brand hover:underline"
                    >
                      {group.name}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="reveal mt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Quy cách đóng bao
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {product.specs.map((spec) => (
                    <li
                      key={spec}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink"
                    >
                      <Package className="h-3.5 w-3.5 text-brand" /> {spec}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="reveal mt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Chứng nhận &amp; hồ sơ
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {product.certifications.map((cert) => (
                    <li
                      key={cert}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 text-[13px] font-semibold text-brand"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> {cert}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="reveal mt-8 flex flex-wrap gap-3">
                <Link
                  href="/lien-he"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  Nhận báo giá gạo sỉ <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={settings.phoneHref}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:border-brand"
                >
                  <Phone className="h-4 w-4" /> {settings.phone}
                </a>
              </div>

              {/* QR truy xuất */}
              <div className="reveal mt-8 rounded-[var(--radius-card)] border border-dashed border-brand/40 bg-surface2/60 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="grid h-14 w-14 flex-none place-items-center rounded-xl border-2 border-brand text-brand">
                      <QrCode className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-ink">
                        Truy xuất lô {product.trace}
                      </p>
                      <p className="mt-1 text-[13px] text-muted">
                        Quét mã QR trên bao hoặc mở kết quả truy xuất của lô này.
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/truy-xuat/${product.trace}`}
                    className="inline-flex flex-none items-center gap-2 rounded-full bg-gold px-5 py-3 text-[14px] font-semibold text-[#2A2107] transition-transform hover:-translate-y-0.5"
                  >
                    Xem kết quả <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sản phẩm cùng nhóm */}
      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
            <SectionHeading
              eyebrow="Cùng nhóm"
              icon={<LayoutGrid className="h-4 w-4" />}
              title="Sản phẩm cùng nhóm"
              lead={`Các dòng gạo khác trong nhóm ${group.name.toLowerCase()}.`}
              action={
                <Link
                  href={`/san-pham/${group.slug}`}
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-brand transition-all hover:gap-3"
                >
                  Xem cả nhóm <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <div className="reveal mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

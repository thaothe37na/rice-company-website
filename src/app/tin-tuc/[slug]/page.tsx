import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import JsonLd from "@/components/json-ld";
import Markdown from "@/components/markdown";
import NewsCard from "@/components/news-card";
import SectionHeading from "@/components/section-heading";
import { getPostBySlug, readNews } from "@/lib/news";
import { site } from "@/content/site";

/**
 * Thân bài minh hoạ — soạn từ excerpt, CHƯA phải nội dung thật.
 * Thay bằng bài KH gửi khi có (Build Spec §6).
 */
const ILLUSTRATIVE_BODIES: Record<string, string[]> = {
  "gia-lua-gao-tuan-nay": [
    "Giá lúa tại các vùng nguyên liệu tuần này nhích nhẹ ở nhóm gạo thơm, trong khi nhóm gạo làm hàng đi ngang. Mức tăng không đều giữa các tỉnh, phụ thuộc vào tiến độ thu hoạch và lượng hàng tồn của thương lái.",
    "Với đại lý và nhà phân phối, đây là giai đoạn nên chốt đơn theo từng đợt ngắn thay vì ôm hàng dài. Hợp đồng có điều khoản điều chỉnh giá theo tuần sẽ an toàn hơn cho cả hai bên.",
    "Ở phía nhà máy, chúng tôi giữ giá thu mua ổn định cho vùng đại điền đã ký, phần nguyên liệu ngoài mua theo giá thị trường từng ngày. Chênh lệch này được bù bằng chi phí xay xát và hậu cần nội bộ.",
    "Dự báo ngắn hạn: giá khó giảm sâu trước khi vụ mùa khu vực phía Nam vào chính vụ. Anh em đại lý nên theo dõi thông tin từng tuần thay vì nghe giá truyền miệng.",
  ],
  "phong-tru-benh-dao-on-lua": [
    "Bệnh đạo ôn thường xuất hiện khi thời tiết âm u, ẩm độ cao, ruộng bón thừa đạm. Vết bệnh ban đầu là những chấm nâu nhỏ hình con thoi trên lá, sau lan thành vệt cháy khô.",
    "Biện pháp canh tác trước hết là giữ ruộng thông thoáng: bón đạm cân đối, không bón lai rai, giữ nước hợp lý và vệ sinh bờ ruộng để hạn chế nguồn bệnh lưu.",
    "Khi bệnh mới chớm ở giai đoạn đẻ nhánh, phun thuốc đúng loại và đúng lúc quan trọng hơn phun nhiều lần. Nên phun vào sáng sớm hoặc chiều mát, lúc trời lặng gió, theo đúng liều khuyến cáo.",
    "Anh em nên thăm đồng đều đặn 3–5 ngày một lần, ghi nhận vị trí ổ bệnh để xử lý cục bộ trước khi phun toàn ruộng. Phòng sớm luôn rẻ hơn chữa muộn.",
  ],
  "xuat-khau-gao-viet-nam": [
    "Các thị trường khó tính như Nhật, EU, Hoa Kỳ đang tăng nhập gạo thơm và gạo đặc sản thay vì gạo phổ thông. Yêu cầu đi kèm là hồ sơ vùng trồng, dư lượng thuốc bảo vệ thực vật và truy xuất theo lô.",
    "Để vào được nhóm này, doanh nghiệp cần chuẩn hoá từ khâu nguyên liệu: hợp đồng vùng trồng rõ mã, nhật ký canh tác, kiểm nghiệm trước khi xay xát và đóng gói đúng quy cách đối tác.",
    "Chi phí chứng nhận và kiểm nghiệm ban đầu không nhỏ, nhưng đổi lại là đơn hàng dài hạn và giá trị trên mỗi tấn cao hơn hẳn. Đây là hướng đi phù hợp với đơn vị đã có nhà máy riêng.",
    "Lam Sơn Thái Bình đang hoàn thiện dữ liệu vùng trồng cho dòng gạo thơm chuyển đổi hữu cơ, sẵn sàng cho đối tác cần truy xuất tận lô. Anh em quan tâm hợp tác, liên hệ trực tiếp để trao đổi hồ sơ.",
  ],
  "lam-son-thai-binh-30-nam": [
    "Năm 1996, xưởng xay xát nhỏ ở quê lúa nhận những chuyến thóc đầu tiên của bà con trong xã. Máy móc còn đơn sơ, nhưng cách làm thì giữ từ đầu: cân đúng, ghi sổ đủ, trả tiền đúng hẹn.",
    "Ba mươi năm sau, Lam Sơn Thái Bình đi từ xay xát thuê tới nhà máy riêng, từ vài tấn một ngày tới vùng nguyên liệu đại điền liên kết với bà con. Năng lực hiện bằng khoảng một phần ba sản lượng của tỉnh.",
    "Cái được lớn nhất không nằm ở số máy mà ở chữ TÍN: nhà phân phối lấy hàng đều, bếp ăn yên tâm về nguồn gốc, người mua lẻ quét mã là biết lô gạo của mình từ đâu về.",
    "Chặng tới, công ty tập trung vào gạo cao cấp chuyển đổi hữu cơ và truy xuất QR hoàn chỉnh cho từng bao. Việc đang làm, anh chị cứ về tận nhà máy xem.",
  ],
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export async function generateStaticParams() {
  return (await readNews()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Không tìm thấy bài viết | Lam Sơn Thái Bình" };
  return pageMetadata({
    seo: post.seo,
    title: `${post.title} | Lam Sơn Thái Bình`,
    description: post.excerpt,
    path: `/tin-tuc/${post.slug}`,
    image: post.image,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [all, post] = await Promise.all([readNews(), getPostBySlug(slug)]);
  if (!post) notFound();

  const body = post.body?.trim() ? post.body : (ILLUSTRATIVE_BODIES[post.slug] ?? []).join("\n\n");
  const others = all.filter((p) => p.slug !== post.slug);
  const related = [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, 3);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    articleSection: post.category,
    author: { "@type": "Organization", name: site.brand },
    publisher: {
      "@type": "Organization",
      name: site.brand,
      logo: { "@type": "ImageObject", url: `${site.url}/logo.png` },
    },
    mainEntityOfPage: `${site.url}/tin-tuc/${post.slug}`,
  };

  return (
    <main>
      <JsonLd data={articleLd} />
      <section className="border-b border-line">
        <div className="mx-auto max-w-[900px] px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
          <Link
            href="/tin-tuc"
            className="reveal inline-flex items-center gap-2 text-[13px] font-semibold text-brand transition-all hover:gap-3"
          >
            <ArrowLeft className="h-4 w-4" /> Tất cả tin tức
          </Link>
          <div className="reveal mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold text-brand">
              {post.category}
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-muted">
              <CalendarDays className="h-4 w-4" /> {formatDate(post.date)}
            </span>
          </div>
          <h1 className="reveal mt-4 max-w-[24ch] font-display text-[clamp(2.1rem,1.3rem+3.6vw,3.5rem)] font-semibold text-ink">
            {post.title}
          </h1>
          <p className="reveal mt-5 max-w-[62ch] text-[16px] text-muted md:text-[17px]">
            {post.excerpt}
          </p>
        </div>
      </section>

      {post.image ? (
        <div className="mx-auto max-w-[820px] px-5 pt-8 md:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image}
            alt={post.title}
            className="w-full rounded-[var(--radius-card)] border border-line object-cover"
          />
        </div>
      ) : null}

      <section>
        <div className="mx-auto max-w-[720px] px-5 py-12 md:px-8 md:py-16">
          <div className="reveal">
            <Markdown content={body} />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
          <SectionHeading
            eyebrow="Tin tức"
            icon={<Newspaper className="h-4 w-4" />}
            title="Bài viết liên quan"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((p) => (
              <NewsCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-5 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-8 md:py-16">
          <div>
            <h2 className="font-display text-[clamp(1.6rem,1.1rem+2vw,2.4rem)] font-semibold text-white">
              Cần báo giá gạo sỉ?
            </h2>
            <p className="mt-2 max-w-[52ch] text-[15px] text-white/80">
              Để lại số điện thoại hoặc gọi hotline, đội ngũ báo giá trong ngày làm việc.
            </p>
          </div>
          <Link
            href="/lien-he"
            className="inline-flex flex-none items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            Liên hệ ngay <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

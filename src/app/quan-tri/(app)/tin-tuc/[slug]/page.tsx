import Link from "next/link";
import NewsForm from "@/components/admin/news-form";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { Head } from "@/components/admin/ui";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const generateMetadata = async ({ params }: Props) => adminTitle((await params).slug === "moi" ? "Viết bài mới" : "Sửa bài viết");

export default async function Page({ params }: Props) {
  await requireAdmin();
  const { slug } = await params;
  const news = await readList("news");
  const article = news.find((n) => n.slug === slug);
  if (!article && slug !== "moi") return <Head crumb="Tin tức" title="Không tìm thấy bài viết" lead="Bài này không có hoặc đã bị xoá." actions={<Link className="ad-btn" href="/quan-tri/tin-tuc">Về danh sách</Link>} />;
  return <NewsForm key={slug} article={article} today={todayVN()} otherKeywords={news.filter((n) => n.slug !== slug).flatMap((n) => n.seo?.keyword || [])} />;
}

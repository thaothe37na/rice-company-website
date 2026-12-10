import News from "@/components/admin/news";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Tin tức");

export default async function Page() {
  await requireAdmin();
  const list = (await readList("news")).map(({ slug, title, cat, date, img, status }) => ({ slug, title, cat, date, img, status }));
  return <News initial={list.sort((a, b) => b.date.localeCompare(a.date))} today={todayVN()} />;
}

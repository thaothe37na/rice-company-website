import { adminTitle, requireAdmin } from "@/components/admin/session";
import Slides from "@/components/admin/slides";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Slide trang chủ");

export default async function Page() {
  await requireAdmin();
  return <Slides initial={await readList("slides")} />;
}

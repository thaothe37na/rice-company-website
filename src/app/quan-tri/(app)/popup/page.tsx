import PopupAdmin from "@/components/admin/popup-admin";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { promoDates, promoStatus, todayVN } from "@/lib/catalog";
import { publicPromos, readList, readSettings } from "@/lib/data";

export const metadata = adminTitle("Popup");

export default async function Page() {
  await requireAdmin();
  const [promos, leads, settings] = await Promise.all([publicPromos(), readList("leads"), readSettings()]);
  const today = todayVN();
  const p = promos.find((x) => x.featured && promoStatus(x, today) !== "ended");
  return <PopupAdmin popup={settings.popup} promo={p ? { title: p.title, text: p.text, img: p.img, tag: p.tag, dates: promoDates(p) } : null} leads={leads.filter((l) => l.kind === "popup").slice(0, 5)} today={today} />;
}

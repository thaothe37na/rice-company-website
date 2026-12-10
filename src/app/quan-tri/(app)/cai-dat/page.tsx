import { adminTitle, requireAdmin } from "@/components/admin/session";
import SettingsAdmin from "@/components/admin/settings";
import { readAccount } from "@/lib/admin-auth";
import { readSettings } from "@/lib/data";

export const metadata = adminTitle("Cài đặt chung");

export default async function Page() {
  await requireAdmin();
  return <SettingsAdmin settings={await readSettings()} user={(await readAccount())?.username ?? ""} />;
}

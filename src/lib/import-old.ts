import { promises as fs } from "fs";
import path from "path";
import type { Lead, Settings } from "@/lib/types";
import { update } from "@/lib/store";

/**
 * Lần đầu chạy bản web mới: chép khách đã để lại số và mã theo dõi từ dữ liệu web cũ (data/*.json).
 * Chỉ đọc file cũ, không sửa, không xoá. Chạy lại không chép trùng.
 */
type OldLead = { id?: string; name?: string; phone?: string; need?: string; createdAt?: string; handled?: boolean };
type OldSettings = { gaId?: string; gscVerification?: string; fbPixelId?: string };

const old = async <T>(name: string): Promise<T | null> => {
  try {
    return JSON.parse(await fs.readFile(path.join(process.cwd(), "data", name), "utf-8")) as T;
  } catch {
    return null;
  }
};

export async function importOld() {
  type Done = { leads?: boolean; tracking?: boolean };
  await update<Done>("import-old", {}, async (done) => {
    if (!done.leads) {
      const list = await old<OldLead[]>("submissions.json");
      if (Array.isArray(list) && list.length) {
        const moved = list.map((l, i): Lead => ({
          id: `cu-${l.id ?? i}`, kind: "quote", name: l.name ?? "", phone: l.phone ?? "", type: "", rice: "", qty: "", place: "", note: l.need ?? "",
          createdAt: l.createdAt ?? new Date(0).toISOString(), handled: l.handled === true,
        }));
        await update<Lead[]>("leads", [], (cur) => [...cur, ...moved.filter((m) => !cur.some((c) => c.id === m.id))]);
        console.log(`[import] đã chép ${moved.length} khách từ web cũ`);
      }
    }
    if (!done.tracking) {
      const s = await old<OldSettings>("settings.json");
      if (s && (s.gaId || s.gscVerification || s.fbPixelId))
        await update<Partial<Settings>>("settings", {}, (cur) => ({ ...cur, tracking: cur.tracking ?? { ga4: s.gaId ?? "", pixel: s.fbPixelId ?? "", gsc: s.gscVerification ?? "" } }));
    }
    return { leads: true, tracking: true };
  });
}

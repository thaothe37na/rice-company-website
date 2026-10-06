import { promises as fs } from "fs";
import path from "path";
import { site as seed } from "@/content/site";

export interface Settings {
  brandName: string;
  brandTagline: string;
  phone: string;
  phoneHref: string;
  hotline: string;
  hotlineHref: string;
  zalo: string;
  facebook: string;
  email: string;
  address: string;
  hours: string;
  taxId: string;
}

const DATA_PATH = path.join(process.cwd(), "data", "settings.json");

const DEFAULT: Settings = {
  brandName: "LAM SƠN THÁI BÌNH",
  brandTagline: "Gạo sạch · Từ 1996",
  phone: seed.phone,
  phoneHref: seed.phoneHref,
  hotline: seed.hotline,
  hotlineHref: seed.hotlineHref,
  zalo: seed.zalo,
  facebook: seed.facebook,
  email: seed.email,
  address: seed.address,
  hours: "Thứ 2 – Thứ 7: 7:30 – 17:30. Chủ nhật: theo hẹn trước.",
  taxId: seed.taxId,
};

export async function readSettings(): Promise<Settings> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT, ...parsed };
  } catch {
    return DEFAULT;
  }
}

export async function writeSettings(settings: Settings): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(settings, null, 2)}\n`, "utf-8");
}

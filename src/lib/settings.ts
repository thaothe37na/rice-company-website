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
  /** Mã đo lường Google Analytics 4 (G-XXXX). Trống = dùng NEXT_PUBLIC_GA_ID nếu có. */
  gaId: string;
  /** Mã xác minh Google Search Console (phần content của thẻ meta). */
  gscVerification: string;
  /** ID Facebook Pixel (dãy số). */
  fbPixelId: string;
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
  gaId: "",
  gscVerification: "",
  fbPixelId: "",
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

/*
 * Kiểm tra mã theo dõi admin dán vào. Các mã này được chèn vào <script>/<meta>
 * nên chỉ chấp nhận đúng định dạng, không cho ký tự lạ.
 * Trả về chuỗi đã chuẩn hoá, hoặc null nếu sai định dạng.
 */
export function normalizeGaId(v: string): string | null {
  const s = v.trim().toUpperCase();
  return s === "" || /^G-[A-Z0-9]{4,20}$/.test(s) ? s : null;
}

export function normalizeGsc(v: string): string | null {
  // cho phép dán cả thẻ <meta name="google-site-verification" content="...">
  const m = v.match(/content=["']([^"']+)["']/);
  const s = (m ? m[1] : v).trim();
  return s === "" || /^[A-Za-z0-9_-]{10,100}$/.test(s) ? s : null;
}

export function normalizePixelId(v: string): string | null {
  const s = v.trim();
  return s === "" || /^\d{8,20}$/.test(s) ? s : null;
}

/** Danh mục cố định và hàm nhỏ dùng ở cả server lẫn trình duyệt. */
import type { Contact, Dealer, DealerType, LineId, NewsCatId, Product, Promo, PromoTone, SeoKey } from "@/lib/types";

export type Line = { id: LineId; name: string; group: string; short: string; note: string; color: string; dot: string };

export const LINES: Record<LineId, Line> = {
  "cao-cap": { id: "cao-cap", name: "Cao cấp · chuyển đổi hữu cơ", group: "Gạo ăn cao cấp", short: "Cao cấp", note: "Chuyển đổi hữu cơ, cho bữa cơm gia đình", color: "var(--cao-cap)", dot: "var(--cao-cap-dot)" },
  "bep-an": { id: "bep-an", name: "Gạo bếp ăn", group: "Gạo bếp ăn", short: "Bếp ăn", note: "Ổn định theo lô cho bếp tập thể, trường học", color: "var(--bep-an)", dot: "var(--bep-an-dot)" },
  "lam-hang": { id: "lam-hang", name: "Gạo làm hàng", group: "Gạo làm hàng", short: "Làm hàng", note: "Số lượng lớn cho nhà phân phối", color: "var(--lam-hang)", dot: "var(--lam-hang)" },
};
export const LINE_LIST = Object.values(LINES);
export const isLine = (v: unknown): v is LineId => typeof v === "string" && v in LINES;

export const PACKS = ["Túi 2kg", "Túi 5kg", "Bao 10kg", "Bao 25kg", "Bao 50kg"];

/** "Gạo ST25" -> "ST25" */
export const bareName = (p: Pick<Product, "name">) => p.name.replace(/^gạo\s+/i, "");
/** Tên trên chip menu: "ST25", nhưng "Gạo tẻ" giữ nguyên cho khỏi trơ chữ "tẻ". */
export const chipName = (p: Pick<Product, "name">) => {
  const b = bareName(p);
  return b[0] === b[0]?.toLocaleLowerCase("vi") && /\p{L}/u.test(b[0] ?? "") ? p.name : b;
};
/** ["Túi 2kg","Túi 5kg","Bao 10kg"] -> "Túi 2kg, 5kg, bao 10kg" */
export function packsText(packs: string[]): string {
  let last = "";
  return packs
    .map((t, i) => {
      const at = t.indexOf(" ");
      const kind = at < 0 ? "" : t.slice(0, at);
      const kg = at < 0 ? t : t.slice(at + 1);
      const out = kind && kind === last ? kg : i ? t[0].toLocaleLowerCase("vi") + t.slice(1) : t;
      last = kind;
      return out;
    })
    .join(", ");
}

export const PROVINCES = ["Hưng Yên", "Hà Nội", "Hải Phòng", "Ninh Bình", "Quảng Ninh"];
export const DEALER_TYPES: DealerType[] = ["Nhà phân phối", "Đại lý", "Cửa hàng", "Siêu thị"];

export const NEWS_CATS: { id: NewsCatId; name: string; color: string }[] = [
  { id: "gia-lua-gao", name: "Giá lúa gạo", color: "var(--cao-cap)" },
  { id: "dich-benh", name: "Dịch bệnh", color: "var(--bep-an)" },
  { id: "xuat-khau", name: "Xuất khẩu", color: "var(--green)" },
  { id: "hoat-dong", name: "Hoạt động công ty", color: "var(--green)" },
  { id: "mon-ngon", name: "Món ngon từ gạo", color: "var(--cao-cap)" },
];
export const newsCat = (id: string) => NEWS_CATS.find((c) => c.id === id) ?? NEWS_CATS[3];

export const PROMO_COLORS: Record<PromoTone, { name: string; color: string; dot: string }> = {
  "cao-cap": { name: "Vàng cao cấp", color: "var(--cao-cap)", dot: "var(--cao-cap-dot)" },
  "bep-an": { name: "Xanh bếp ăn", color: "var(--bep-an)", dot: "var(--bep-an-dot)" },
  green: { name: "Xanh Lam Sơn", color: "var(--green)", dot: "var(--green)" },
  yellow: { name: "Vàng nút bấm", color: "var(--ink)", dot: "var(--yellow)" },
};

export const SEO_KEYS: { key: SeoKey; label: string; path: string }[] = [
  { key: "trang-chu", label: "Trang chủ", path: "/" },
  { key: "san-pham", label: "Sản phẩm", path: "/san-pham" },
  { key: "truy-xuat", label: "Truy xuất", path: "/truy-xuat" },
  { key: "dai-ly", label: "Đại lý", path: "/dai-ly" },
  { key: "khuyen-mai", label: "Khuyến mãi", path: "/khuyen-mai" },
  { key: "gioi-thieu", label: "Giới thiệu", path: "/gioi-thieu" },
  { key: "tin-tuc", label: "Tin tức", path: "/tin-tuc" },
  { key: "lien-he", label: "Liên hệ", path: "/lien-he" },
];

// ---------- ngày ----------
/** Hôm nay theo giờ Việt Nam, YYYY-MM-DD (server chạy giờ nào cũng đúng). */
export const todayVN = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);
/** 2026-06-12 -> 12/06/2026 */
export const dmy = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return d ? `${d}/${m}/${y}` : iso;
};

export type PromoStatus = "now" | "soon" | "ended";
export const promoStatus = (p: Pick<Promo, "start" | "end">, today: string): PromoStatus =>
  p.end && p.end < today ? "ended" : p.start && p.start > today ? "soon" : "now";
/** "01/11 đến 30/11/2026"; khác năm thì ghi đủ cả hai năm. */
export function promoDates(p: Pick<Promo, "start" | "end">): string {
  if (!p.start && !p.end) return "";
  if (!p.end) return `Từ ${dmy(p.start)}`;
  if (!p.start) return `Đến ${dmy(p.end)}`;
  return `${p.start.slice(0, 4) === p.end.slice(0, 4) ? dmy(p.start).slice(0, 5) : dmy(p.start)} đến ${dmy(p.end)}`;
}
/** Chữ chờ LSTB điền: cả chuỗi nằm trong [ ]. */
export const isPlaceholder = (s: string) => /^\s*\[[^\]]*\]\s*$/.test(s);

// ---------- liên hệ ----------
export const digits = (s: string) => s.replace(/\D/g, "");
export const telHref = (phone: string) => `tel:${digits(phone)}`;
export const validPhone = (s: string) => /^(\+?84|0)\d{8,10}$/.test(s.replace(/[\s.()-]/g, ""));
export const zaloHref = (c: Pick<Contact, "zalo" | "hotline">) => {
  const z = (c.zalo || c.hotline).trim();
  return /^https?:\/\//.test(z) ? z : `https://zalo.me/${digits(z)}`;
};
/** Nút Chỉ đường: link hoặc toạ độ admin dán, không có thì tìm theo tên + địa chỉ. */
export const mapsHref = (d: Pick<Dealer, "maps" | "name" | "addr" | "prov">) =>
  /^https:\/\//.test(d.maps) ? d.maps : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.maps || `${d.name}, ${d.addr}, ${d.prov}`)}`;

/** Bỏ dấu để tìm kiếm: "Gạo Đài thơm" -> "gao dai thom". */
export const plain = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/\s+/g, " ").trim();

// ---------- mã lô ----------
/** " ls-2026_0142 " -> "LS-2026-0142"; "142" -> mã của năm hiện có. */
export const normCode = (v: string, year = "2026") => {
  const c = v.trim().toUpperCase().replace(/\s+/g, "").replace(/_/g, "-");
  return /^\d{3,4}$/.test(c) ? `LS-${year}-${c.padStart(4, "0")}` : c;
};
/** Nội dung quét được từ tem: link tới trang truy xuất hoặc chính mã lô. */
export const codeFromScan = (text: string) => /LS-\d{4}-\d{3,6}/i.exec(text)?.[0].toUpperCase() ?? "";
/** Quét quá số này thì trang kết quả hiện cảnh báo. */
export const SCAN_WARN = 30;

/** Mã video từ link YouTube (watch, youtu.be, embed, shorts); rỗng nếu không phải YouTube. */
export const youtubeId = (url: string) =>
  /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/))([\w-]{11})(?![\w-])/.exec(url.trim())?.[1] ?? "";

/** Số phút đọc, tính 200 chữ mỗi phút. */
export const readMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

/**
 * Kiểm tra và làm sạch dữ liệu form. Dùng ở cả hai nơi: trình duyệt (báo lỗi ngay dưới ô)
 * và API (chặn thật). Trả về dữ liệu sạch kèm lỗi theo tên ô.
 */
import { isFile, isLink, isDate, TRACK_RX, trackNorm } from "@/components/admin/logic";
import { DEALER_TYPES, isLine, NEWS_CATS, PROMO_COLORS, SEO_KEYS, validPhone, youtubeId } from "@/lib/catalog";
import { parseSeo } from "@/lib/seo";
import type { About, Article, Contact, Dealer, DealerType, Doc, Img, Lot, NewsCatId, Popup, Product, Promo, PromoTone, SeoKey, Settings, Slide } from "@/lib/types";

export type Errs = Record<string, string>;
export type Checked<T> = { value: T; errs: Errs };
type Obj = Record<string, unknown>;

const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
/** Chữ nhiều dòng: bỏ ký tự điều khiển, cắt theo độ dài. */
const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.normalize("NFC").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max) : "";
/** Chữ một dòng. */
const line = (v: unknown, max: number) => text(v, max * 2).replace(/\s+/g, " ").slice(0, max);
const file = (v: unknown) => {
  const s = line(v, 500);
  return isFile(s) ? s : "";
};
const oneOf = <T extends string>(v: unknown, all: readonly T[], def: T): T => (all.includes(v as T) ? (v as T) : def);

// ---------- sản phẩm ----------
export type ProductInput = Omit<Product, "slug">;
export const FALLBACK_IMG: Img = { src: "/img/hat-gao.jpg", alt: "Hạt gạo trắng trong", label: "Hạt gạo" };

export function parseProduct(raw: unknown, draft = false): Checked<ProductInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const name = line(o.name, 100);
  const packs = [...new Set(list(o.packs, 12).map((p) => line(p, 30)).filter((p) => /^(Túi|Bao|Hộp) \d+([.,]\d+)?kg$/.test(p)))];
  const images = list(o.images, 12).flatMap((v): Img[] => {
    const i = obj(v);
    const src = file(i.src);
    const label = line(i.label, 80);
    return src ? [{ src, alt: line(i.alt, 200) || name, ...(label ? { label } : {}) }] : [];
  });
  const short = line(o.short, 200);
  if (!name) errs.name = "Nhập tên sản phẩm.";
  if (!isLine(o.line)) errs.line = "Chọn dòng sản phẩm.";
  if (!draft && !short) errs.short = "Nhập mô tả ngắn để hiện trên thẻ sản phẩm.";
  if (!draft && !packs.length) errs.packs = "Chọn ít nhất một quy cách đóng gói.";
  const t = list(o.taste, 3).map((n) => (Number.isInteger(n) ? Math.min(5, Math.max(1, n as number)) : 3));
  const def = Number.isInteger(o.defaultPack) ? (o.defaultPack as number) : 0;
  return {
    errs,
    value: {
      name,
      line: isLine(o.line) ? o.line : "cao-cap",
      short,
      lead: text(o.lead, 600),
      desc: text(o.desc, 20000),
      packs,
      defaultPack: def >= 0 && def < packs.length ? def : 0,
      taste: [t[0] ?? 3, t[1] ?? 3, t[2] ?? 3],
      specs: list(o.specs, 16).map((p): [string, string] => (Array.isArray(p) ? [line(p[0], 60), line(p[1], 200)] : ["", ""])).filter(([a, b]) => a && b),
      cook: list(o.cook, 12).map((c) => line(c, 300)).filter(Boolean),
      images: images.length ? images : [FALLBACK_IMG],
      docs: list(o.docs, 20).flatMap((v): Doc[] => {
        const d = obj(v);
        const url = file(d.url);
        return url ? [{ name: line(d.name, 120) || "Hồ sơ", url }] : [];
      }),
      hidden: draft || o.hidden === true,
      offMenu: o.offMenu === true,
      ...(parseSeo(o.seo) ? { seo: parseSeo(o.seo) } : {}),
    },
  };
}

// ---------- slide ----------
export type SlideInput = Omit<Slide, "id" | "on">;
export function parseSlide(raw: unknown): Checked<SlideInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const title = line(o.title, 120);
  const place = line(o.place, 60);
  const href = line(o.href, 300);
  const value = {
    img: file(o.img), imgM: file(o.imgM), alt: line(o.alt, 200) || title, place, label: line(o.label, 40) || place || "Slide",
    title, lead: line(o.lead, 300), cta: line(o.cta, 40), href,
  };
  if (!title) errs.title = "Nhập tiêu đề slide.";
  if (!value.cta) errs.cta = "Nhập chữ trên nút.";
  if (!value.img) errs.img = "Chọn ảnh máy tính.";
  if (!isLink(href)) errs.href = "Chọn trang nút dẫn tới.";
  return { value, errs };
}

// ---------- đại lý ----------
export type DealerInput = Omit<Dealer, "id" | "x" | "y">;
export function parseDealer(raw: unknown): Checked<DealerInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const value: DealerInput = {
    name: line(o.name, 120), type: oneOf<DealerType>(o.type, DEALER_TYPES, "Đại lý"), prov: line(o.prov, 40), addr: line(o.addr, 200),
    phone: line(o.phone, 30), hours: line(o.hours, 60) || "7:00 đến 19:00", maps: line(o.maps, 500), hidden: o.hidden === true,
  };
  if (!value.name) errs.name = "Nhập tên đại lý.";
  if (!value.prov) errs.prov = "Chọn tỉnh, thành.";
  if (!value.addr) errs.addr = "Nhập địa chỉ để khách tìm đường.";
  if (!validPhone(value.phone)) errs.phone = "Nhập số điện thoại 10 số.";
  if (value.maps && !(/^https:/.test(value.maps) && isLink(value.maps)) && !/^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(value.maps))
    errs.maps = "Dán link bắt đầu bằng https:// hoặc toạ độ dạng 20.4463, 106.3366";
  return { value, errs };
}

// ---------- khuyến mãi ----------
export type PromoInput = Omit<Promo, "id">;
const NEED_LINK = "Nhập đường dẫn bắt đầu bằng / hoặc https://";
export function parsePromo(raw: unknown): Checked<PromoInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const cta = obj(o.cta);
  const cta2 = obj(o.cta2);
  const title = line(o.title, 120);
  const featured = o.featured === true;
  const type = cta.type === "link" ? "link" : "lead";
  const value: PromoInput = {
    title, tag: line(o.tag, 60), tone: oneOf(o.tone, Object.keys(PROMO_COLORS) as PromoTone[], "green"),
    start: line(o.start, 10), end: line(o.end, 10), apply: line(o.apply, 120), offer: line(o.offer, 160), text: text(o.text, 400),
    img: file(o.img), imgD: file(o.imgD), alt: line(o.alt, 200) || title,
    sticker: list(o.sticker, 3).map((x) => line(x, 24)).filter(Boolean),
    cta: { type, label: line(cta.label, 40), href: type === "link" ? line(cta.href, 300) : "" },
    cta2: { label: featured ? line(cta2.label, 40) : "", href: featured ? line(cta2.href, 300) : "" },
    notice: o.notice === true, featured, hidden: o.hidden === true,
  };
  if (!title) errs.title = "Nhập tên chương trình.";
  if (!value.tag) errs.tag = "Nhập nhãn, ví dụ Gia đình.";
  if (!value.text) errs.text = "Nhập mô tả ngắn cho chương trình.";
  if (!isDate(value.start)) errs.start = "Chọn ngày bắt đầu.";
  if (!isDate(value.end)) errs.end = "Chọn ngày kết thúc.";
  else if (!errs.start && value.end < value.start) errs.end = "Ngày kết thúc phải sau ngày bắt đầu.";
  if (!value.img) errs.img = "Chọn ảnh chính cho chương trình.";
  if (featured && !value.cta.label) errs.ctaLabel = "Chương trình nổi bật cần chữ trên nút.";
  if (type === "link" && (value.cta.label || value.cta.href) && !isLink(value.cta.href)) errs.ctaHref = NEED_LINK;
  if (value.cta2.label && !isLink(value.cta2.href)) errs.cta2Href = NEED_LINK;
  if (!value.cta2.label) value.cta2.href = "";
  return { value, errs };
}

// ---------- mã lô ----------
export type LotInput = Omit<Lot, "code" | "scans">;
export function parseLot(raw: unknown): Checked<LotInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const ha = typeof o.ha === "number" ? o.ha : Number(line(o.ha, 12).replace(",", "."));
  const value: LotInput = {
    product: line(o.product, 100), pack: line(o.pack, 30), area: line(o.area, 120), place: line(o.place, 160),
    ha: Number.isFinite(ha) ? Math.round(ha * 100) / 100 : -1, season: line(o.season, 60),
    sow: line(o.sow, 10), harvest: line(o.harvest, 10), mill: line(o.mill, 10), packed: line(o.packed, 10),
    certNo: line(o.certNo, 60), certUrl: file(o.certUrl),
  };
  if (!value.product) errs.product = "Chọn sản phẩm.";
  if (!value.pack) errs.pack = "Chọn quy cách.";
  if (!value.area) errs.area = "Nhập vùng trồng.";
  if (value.ha < 0 || value.ha > 100000) errs.ha = "Nhập diện tích bằng số, ví dụ 42.";
  if (!value.harvest) errs.harvest = "Chọn ngày thu hoạch.";
  if (!value.packed) errs.packed = "Chọn ngày đóng gói.";
  // Ngày phải đi đúng thứ tự: gieo, thu hoạch, xay xát, đóng gói
  let prev = "";
  for (const [k, name] of [["sow", "ngày gieo cấy"], ["harvest", "ngày thu hoạch"], ["mill", "ngày xay xát"], ["packed", "ngày đóng gói"]] as const) {
    const v = value[k];
    if (!v) continue;
    if (!isDate(v)) errs[k] = "Ngày chưa đúng.";
    else if (prev && v < prev.slice(0, 10)) errs[k] = `Ngày này đang trước ${prev.slice(10)}.`;
    else prev = v + name;
  }
  return { value, errs };
}

// ---------- tin tức ----------
export type ArticleInput = Omit<Article, "slug">;
export function parseArticle(raw: unknown): Checked<ArticleInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const status = o.status === "pub" ? "pub" : "draft";
  const title = line(o.title, 160);
  const value: ArticleInput = {
    title, date: line(o.date, 10), cat: oneOf(o.cat, NEWS_CATS.map((c) => c.id) as NewsCatId[], "hoat-dong"),
    img: file(o.img), alt: line(o.alt, 200) || title, excerpt: text(o.excerpt, 400), lead: text(o.lead, 800), body: text(o.body, 100000),
    tags: list(o.tags, 10).map((t): [string, string] => (Array.isArray(t) ? [line(t[0], 40), line(t[1], 300)] : ["", ""])).filter(([t]) => t),
    status,
    ...(parseSeo(o.seo) ? { seo: parseSeo(o.seo) } : {}),
  };
  if (!title) errs.title = "Nhập tiêu đề bài viết.";
  if (!isDate(value.date)) errs.date = "Chọn ngày đăng.";
  value.tags = value.tags.map(([t, h]) => [t, h || `/tin-tuc?muc=${value.cat}`]);
  if (value.tags.some(([, h]) => !isLink(h))) errs.tags = `Thẻ cần ${NEED_LINK.charAt(0).toLowerCase()}${NEED_LINK.slice(1)}`;
  if (status === "pub") {
    if (!value.img) errs.img = "Chọn ảnh bìa để bài hiện đẹp ở trang Tin tức.";
    if (!value.excerpt) errs.excerpt = "Nhập mô tả ngắn, hiện ở danh sách tin.";
    if (!value.body) errs.body = "Bài chưa có nội dung.";
  }
  return { value, errs };
}

// ---------- cài đặt ----------
export function parsePopup(raw: unknown): Checked<Popup> {
  const o = obj(raw);
  const errs: Errs = {};
  const value: Popup = {
    on: o.on === true, mode: o.mode === "promo" ? "promo" : "lead", title: line(o.title, 100), desc: line(o.desc, 240), cta: line(o.cta, 30),
    delay: oneOf(o.delay, ["2500", "5000", "scroll"] as const, "scroll"), freq: o.freq === "day" ? "day" : "session",
  };
  if (!value.title) errs.title = "Nhập tiêu đề popup.";
  if (!value.desc) errs.desc = "Nhập mô tả popup.";
  if (!value.cta) errs.cta = "Nhập chữ trên nút.";
  return { value, errs };
}

const ytOk = (v: string) => !v || (isLink(v) && /^https:\/\//.test(v) && /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(v).hostname));
export type AboutInput = About & { film: string };
export function parseAbout(raw: unknown): Checked<AboutInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const rows = (v: unknown, max: number, lens: number[]) =>
    list(v, max).map((r) => lens.map((n, i) => line(Array.isArray(r) ? r[i] : "", n))).filter((r) => r.some(Boolean));
  const value: AboutInput = {
    film: line(o.film, 300), filmTitle: line(o.filmTitle, 80) || "Phim giới thiệu", filmSub: line(o.filmSub, 140), filmImg: file(o.filmImg) || "/img/video-poster.webp",
    stats: rows(o.stats, 3, [20, 60]) as About["stats"],
    miles: rows(o.miles, 6, [12, 60, 160]) as About["miles"],
    zones: rows(o.zones, 10, [60, 80]) as About["zones"],
    certs: list(o.certs, 12).flatMap((x): Doc[] => {
      const d = obj(x);
      const url = file(d.url);
      return url ? [{ name: line(d.name, 120) || "Hồ sơ", url }] : [];
    }),
    partners: list(o.partners, 24).map((x) => {
      const d = obj(x);
      return { name: line(d.name, 80), img: file(d.img), url: line(d.url, 300) };
    }).filter((d) => d.name || d.img || d.url),
  };
  if (!youtubeId(value.film) && value.film) errs.film = "Dán link video YouTube, dạng https://www.youtube.com/watch?v=…";
  if (value.stats.some(([a, b]) => !a || !b)) errs.stats = "Điền đủ con số và chú thích, hoặc bỏ dòng đó.";
  if (value.miles.some(([a, b]) => !a || !b)) errs.miles = "Mỗi mốc cần năm và tên mốc.";
  if (value.zones.some(([a]) => !a)) errs.zones = "Nhập tên vùng trồng, hoặc bỏ dòng đó.";
  if (value.partners.some((d) => !d.name)) errs.partners = "Nhập tên cho từng đối tác.";
  else if (value.partners.some((d) => d.url && !(isLink(d.url) && /^https?:\/\//.test(d.url)))) errs.partners = "Link đối tác cần bắt đầu bằng https://";
  return { value, errs };
}

export type InfoInput = Contact;
export function parseInfo(raw: unknown): Checked<InfoInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const value: InfoInput = {
    company: line(o.company, 120), address: line(o.address, 200), hotline: line(o.hotline, 30), email: line(o.email, 120), tax: line(o.tax, 20).replace(/\s/g, ""),
    hours: line(o.hours, 100), zalo: line(o.zalo, 200), facebook: line(o.facebook, 300), youtube: line(o.youtube, 300), map: line(o.map, 600),
  };
  const digits = (s: string) => s.replace(/\D/g, "").length;
  const site = (v: string, hosts: RegExp) => !v || (isLink(v) && /^https:\/\//.test(v) && hosts.test(new URL(v).hostname));
  if (!value.company) errs.company = "Nhập tên công ty.";
  if (!value.address) errs.address = "Nhập địa chỉ.";
  if (digits(value.hotline) < 8 || /[^\d\s.()+-]/.test(value.hotline)) errs.hotline = "Nhập số hotline, ít nhất 8 số.";
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(value.email)) errs.email = "Email chưa đúng, ví dụ ten@congty.vn";
  if (!/^\d{10}(-\d{3})?$/.test(value.tax)) errs.tax = "Mã số thuế gồm 10 số (chi nhánh thêm -xxx).";
  if (value.zalo && !(/^https:\/\//.test(value.zalo) ? site(value.zalo, /(^|\.)zalo\.me$/) : digits(value.zalo) >= 9 && !/[^\d\s.()+-]/.test(value.zalo)))
    errs.zalo = "Nhập số điện thoại dùng Zalo hoặc link https://zalo.me/…";
  if (!site(value.facebook, /(^|\.)(facebook|fb)\.com$/)) errs.facebook = "Dán link dạng https://www.facebook.com/tenfanpage";
  if (!ytOk(value.youtube)) errs.youtube = "Dán link dạng https://www.youtube.com/@tenkenh";
  if (!site(value.map, /(^|\.)(google\.[a-z.]+|goo\.gl)$/)) errs.map = "Dán link chia sẻ từ Google Maps, dạng https://maps.app.goo.gl/…";
  return { value, errs };
}

export type SeoPageInput = Settings["seo"][SeoKey] & { key: SeoKey };
export function parseSeoPage(raw: unknown): Checked<SeoPageInput> {
  const o = obj(raw);
  const errs: Errs = {};
  const key = SEO_KEYS.find((k) => k.key === o.key)?.key;
  const value: SeoPageInput = { key: key ?? "trang-chu", title: line(o.title, 120), desc: line(o.desc, 320), img: file(o.img) };
  if (!key) errs.key = "Không có trang này.";
  if (!value.title) errs.title = "Nhập tiêu đề trang.";
  if (!value.desc) errs.desc = "Nhập mô tả trang.";
  return { value, errs };
}

export const TRACK_ERR = {
  ga4: "Mã GA4 có dạng G-XXXXXXXXXX.",
  pixel: "Pixel ID chỉ gồm số, 8 đến 20 chữ số.",
  gsc: "Dán đúng mã xác minh hoặc cả thẻ meta Google đưa.",
};
export function parseTracking(raw: unknown): Checked<Settings["tracking"]> {
  const o = obj(raw);
  const errs: Errs = {};
  const get = (k: "ga4" | "pixel" | "gsc") => {
    const v = trackNorm(k, typeof o[k] === "string" ? (o[k] as string).slice(0, 500) : "");
    if (v && !TRACK_RX[k].test(v)) errs[k] = TRACK_ERR[k];
    return v;
  };
  return { value: { ga4: get("ga4"), pixel: get("pixel"), gsc: get("gsc") }, errs };
}

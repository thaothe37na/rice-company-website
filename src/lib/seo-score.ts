/**
 * Chấm điểm SEO cho bài viết (giống Rank Math / Yoast nhưng gọn hơn).
 * Chạy ở trình duyệt khi admin gõ bài; chỉ là gợi ý, không chặn xuất bản.
 * File này không import gì để chạy được thẳng bằng `node --test`.
 */

export type SeoStatus = "good" | "ok" | "bad";

export type SeoCheck = {
  id: string;
  status: SeoStatus;
  /** Câu tiếng Việt hiện cho admin đọc. */
  text: string;
};

export type SeoInput = {
  keyword?: string;
  title: string;
  /** Tiêu đề SEO admin nhập; trống thì dùng `fallbackSeoTitle`. */
  seoTitle?: string;
  fallbackSeoTitle?: string;
  /** Mô tả SEO admin nhập; trống thì dùng mô tả ngắn. */
  seoDescription?: string;
  excerpt?: string;
  slug?: string;
  /** Thân bài dạng Markdown (có thể lẫn HTML). */
  body?: string;
  coverImage?: string;
  /** Từ khoá chính của các bài khác, để báo trùng. */
  otherKeywords?: string[];
  /** Tên miền của web, để biết link nào là link nội bộ. */
  siteHost?: string;
};

export type SeoReport = {
  score: number;
  checks: SeoCheck[];
  words: number;
};

export const SEO_TITLE_RANGE = [50, 60] as const;
export const SEO_DESC_RANGE = [120, 160] as const;
export const DENSITY_RANGE = [0.5, 2.5] as const;
const LONG_PARAGRAPH = 150;
const SECTION_WITHOUT_HEADING = 300;

/** Mô tả ảnh mặc định / vô nghĩa, coi như chưa có alt. */
const PLACEHOLDER_ALTS = new Set(["anh", "anh bai viet", "hinh anh", "image", "img", "photo", "picture", "mo ta anh"]);

// ---------- xử lý chữ tiếng Việt ----------

/** Chuẩn hoá Unicode (gõ Telex trên Mac hay ra dạng tổ hợp) + chữ thường. */
function lower(s: string): string {
  return s.normalize("NFC").toLocaleLowerCase("vi");
}

/** Bỏ dấu: "Gạo Đài Thơm" -> "gao dai thom". */
export function stripAccents(s: string): string {
  return lower(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").normalize("NFC");
}

function hasAccents(s: string): boolean {
  return stripAccents(s) !== lower(s);
}

const WORD_RE = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

/** Tách từ. Tiếng Việt viết cách theo âm tiết nên mỗi cụm cách nhau bằng khoảng trắng là một từ. */
export function tokenize(s: string): string[] {
  return lower(s).match(WORD_RE) ?? [];
}

export function countWords(s: string): number {
  return tokenize(s).length;
}

/**
 * Đếm số lần cụm từ khoá xuất hiện, so theo từng từ nên "gạo" không khớp "gạoo".
 * Từ khoá có dấu thì so có dấu; gõ không dấu thì so cả hai bên sau khi bỏ dấu.
 */
export function countPhrase(text: string, keyword: string): number {
  const fold = hasAccents(keyword) ? (w: string) => w : stripAccents;
  const k = tokenize(keyword).map(fold);
  if (k.length === 0) return 0;
  const t = tokenize(text).map(fold);
  let n = 0;
  for (let i = 0; i + k.length <= t.length; i++) {
    let hit = true;
    for (let j = 0; j < k.length; j++) {
      if (t[i + j] !== k[j]) {
        hit = false;
        break;
      }
    }
    if (hit) {
      n++;
      i += k.length - 1;
    }
  }
  return n;
}

/** Vị trí (tính theo từ) lần đầu từ khoá xuất hiện, -1 nếu không có. */
function phraseIndex(text: string, keyword: string): number {
  const fold = hasAccents(keyword) ? (w: string) => w : stripAccents;
  const k = tokenize(keyword).map(fold);
  const t = tokenize(text).map(fold);
  if (k.length === 0) return -1;
  for (let i = 0; i + k.length <= t.length; i++) {
    if (k.every((w, j) => t[i + j] === w)) return i;
  }
  return -1;
}

function slugMatch(slug: string, keyword: string): boolean {
  const k = stripAccents(keyword).match(WORD_RE)?.join("-");
  if (!k) return false;
  return `-${slug.toLowerCase()}-`.includes(`-${k}-`);
}

// ---------- đọc Markdown ----------

type Block = { kind: "heading"; level: number; text: string } | { kind: "para"; text: string };

type ParsedBody = {
  blocks: Block[];
  plain: string;
  images: { alt: string }[];
  links: string[];
};

/** Bỏ ký hiệu Markdown/HTML trong một dòng, giữ lại chữ người đọc thấy. */
function inlineText(s: string): string {
  return s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/<img\b[^>]*>/gi, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_~`>#|]/g, " ");
}

function parseBody(md: string): ParsedBody {
  const src = md.replace(/\r\n?/g, "\n").replace(/```[\s\S]*?(```|$)/g, "\n");
  const images: { alt: string }[] = [];
  const links: string[] = [];

  for (const m of src.matchAll(/!\[([^\]]*)\]\(([^)\s]*)[^)]*\)/g)) images.push({ alt: m[1] });
  for (const m of src.matchAll(/<img\b[^>]*>/gi)) {
    const alt = /\balt\s*=\s*(["'])(.*?)\1/i.exec(m[0]);
    images.push({ alt: alt ? alt[2] : "" });
  }
  for (const m of src.matchAll(/(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) links.push(m[1]);
  for (const m of src.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1/gi)) links.push(m[2]);

  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    const text = inlineText(para.join(" ")).replace(/\s+/g, " ").trim();
    if (text) blocks.push({ kind: "para", text });
    para = [];
  };

  for (const line of src.split("\n")) {
    const md = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    const html = /^\s*<h([1-6])\b[^>]*>(.*?)<\/h\1>\s*$/i.exec(line);
    if (md || html) {
      flush();
      const level = md ? md[1].length : Number(html![1]);
      blocks.push({ kind: "heading", level, text: inlineText(md ? md[2] : html![2]).replace(/\s+/g, " ").trim() });
    } else if (!line.trim()) {
      flush();
    } else if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      // mỗi gạch đầu dòng tính là một đoạn riêng
      flush();
      para.push(line.replace(/^\s*([-*+]|\d+[.)])\s+/, ""));
      flush();
    } else {
      para.push(line);
    }
  }
  flush();

  const plain = blocks.map((b) => b.text).join("\n");
  return { blocks, plain, images, links };
}

function isInternal(href: string, host: string): boolean {
  if (/^(#|mailto:|tel:|zalo:)/i.test(href)) return false;
  if (!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href)) return true; // "/san-pham", "tin-tuc/..."
  try {
    const h = new URL(href, "https://x.invalid").hostname.replace(/^www\./, "");
    return !!host && h === host.replace(/^www\./, "");
  } catch {
    return false;
  }
}

// ---------- chấm điểm ----------

const WEIGHT: Record<SeoStatus, number> = { good: 1, ok: 0.5, bad: 0 };

export function scoreSeo(input: SeoInput): SeoReport {
  const keyword = (input.keyword ?? "").replace(/\s+/g, " ").trim();
  const title = input.title.trim();
  const seoTitle = (input.seoTitle ?? "").trim() || (input.fallbackSeoTitle ?? title).trim();
  const desc = (input.seoDescription ?? "").trim() || (input.excerpt ?? "").trim();
  const slug = (input.slug ?? "").trim();
  const body = parseBody(input.body ?? "");
  const host = (input.siteHost ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const words = countWords(body.plain);
  const checks: SeoCheck[] = [];
  const add = (id: string, status: SeoStatus, text: string) => checks.push({ id, status, text });

  const paras = body.blocks.filter((b) => b.kind === "para");
  const subheadings = body.blocks.filter((b) => b.kind === "heading" && (b.level === 2 || b.level === 3));

  // --- từ khoá chính ---
  if (!keyword) {
    add("keyword", "bad", "Chưa nhập từ khoá chính. Nhập từ khoá để kiểm tra tiêu đề, đường dẫn, mô tả…");
  } else {
    const kwWords = countWords(keyword);
    if (kwWords > 6) add("keyword", "ok", `Từ khoá chính hơi dài (${kwWords} từ). Nên gọn trong 2–5 từ.`);

    const dup = (input.otherKeywords ?? []).some((k) => k && stripAccents(k).trim() === stripAccents(keyword));
    if (dup) add("keyword-dup", "ok", "Đã có bài khác dùng từ khoá này. Hai bài sẽ tự tranh nhau trên Google, nên chọn từ khoá khác.");

    const at = phraseIndex(title, keyword);
    const titleLen = countWords(title);
    if (at < 0) add("kw-title", "bad", "Tiêu đề bài chưa có từ khoá chính.");
    else if (at <= Math.max(1, Math.floor(titleLen / 3))) add("kw-title", "good", "Tiêu đề bài có từ khoá chính, lại nằm ở đầu.");
    else add("kw-title", "ok", "Tiêu đề có từ khoá chính, nhưng nên đưa từ khoá lên đầu tiêu đề.");

    if ((input.seoTitle ?? "").trim() && countPhrase(seoTitle, keyword) === 0)
      add("kw-seo-title", "bad", "Tiêu đề SEO (hiện trên Google) chưa có từ khoá chính.");

    if (!slug) add("kw-slug", "ok", "Chưa có đường dẫn bài. Nhập tiêu đề để web tự tạo.");
    else if (slugMatch(slug, keyword)) add("kw-slug", "good", "Đường dẫn bài có từ khoá chính.");
    else add("kw-slug", "bad", "Đường dẫn bài chưa có từ khoá chính.");

    // thiếu mô tả / thiếu nội dung đã có mục riêng báo, không trừ điểm hai lần
    if (desc) {
      if (countPhrase(desc, keyword) > 0) add("kw-desc", "good", "Mô tả SEO có từ khoá chính.");
      else add("kw-desc", "bad", "Mô tả SEO chưa có từ khoá chính.");
    }

    const intro = paras[0]?.text ?? "";
    if (intro) {
      if (countPhrase(intro, keyword) > 0) add("kw-intro", "good", "Đoạn mở đầu bài có từ khoá chính.");
      else add("kw-intro", "bad", "Đoạn mở đầu chưa có từ khoá chính. Nên nhắc từ khoá ngay trong đoạn đầu.");
    }

    if (words > 0) {
      const hits = countPhrase(body.plain, keyword);
      const density = (hits / words) * 100;
      const pct = density.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
      if (hits === 0) add("kw-density", "bad", "Nội dung bài chưa nhắc tới từ khoá chính lần nào.");
      else if (density < DENSITY_RANGE[0]) add("kw-density", "ok", `Từ khoá xuất hiện ${hits} lần (${pct}%), hơi ít. Nên khoảng 0,5–2,5%.`);
      else if (density > DENSITY_RANGE[1]) add("kw-density", "bad", `Từ khoá lặp ${hits} lần (${pct}%), quá dày, Google dễ coi là nhồi từ khoá. Nên khoảng 0,5–2,5%.`);
      else add("kw-density", "good", `Từ khoá xuất hiện ${hits} lần (${pct}%), vừa đủ.`);
    }

    if (subheadings.length > 0) {
      if (subheadings.some((h) => countPhrase(h.text, keyword) > 0)) add("kw-heading", "good", "Có tiêu đề phụ (H2/H3) chứa từ khoá chính.");
      else add("kw-heading", "ok", "Chưa có tiêu đề phụ (H2/H3) nào chứa từ khoá chính.");
    }
  }

  // --- độ dài bài ---
  if (words < 300) add("length", "bad", `Bài viết quá ngắn (${words} từ). Cần ít nhất 300 từ, tốt nhất từ 600 từ.`);
  else if (words < 600) add("length", "ok", `Bài dài ${words} từ, đạt mức tối thiểu. Viết thêm tới 600 từ sẽ tốt hơn.`);
  else add("length", "good", `Bài dài ${words} từ, đủ chi tiết.`);

  // --- tiêu đề phụ ---
  if (subheadings.length === 0) {
    add("headings", "bad", "Chưa có tiêu đề phụ H2/H3. Chia bài thành từng mục bằng ## hoặc ### cho dễ đọc.");
  } else {
    let longest = 0;
    let run = 0;
    for (const b of body.blocks) {
      if (b.kind === "heading") run = 0;
      else run += countWords(b.text);
      longest = Math.max(longest, run);
    }
    if (longest > SECTION_WITHOUT_HEADING)
      add("headings", "ok", `Đã có ${subheadings.length} tiêu đề phụ H2/H3, nhưng có mục dài hơn ${SECTION_WITHOUT_HEADING} từ. Nên chia thêm tiêu đề phụ.`);
    else add("headings", "good", `Đã có đủ các tiêu đề phụ H2/H3 (${subheadings.length} cái).`);
  }

  if (body.blocks.some((b) => b.kind === "heading" && b.level === 1))
    add("h1", "ok", "Trong bài có tiêu đề cấp 1 (#). Tiêu đề bài đã là H1, trong bài chỉ nên dùng ## và ###.");

  // --- ảnh ---
  if (input.coverImage?.trim()) add("cover", "good", "Đã có ảnh bìa (ảnh đại diện khi chia sẻ).");
  else add("cover", "bad", "Chưa có ảnh bìa. Bài không có ảnh đại diện khi chia sẻ lên Zalo, Facebook.");

  if (body.images.length === 0) {
    add("images", "ok", "Trong bài chưa có ảnh nào. Nên chèn ít nhất 1 ảnh minh hoạ.");
  } else {
    const missing = body.images.filter((img) => {
      const a = stripAccents(img.alt).replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
      return !a || PLACEHOLDER_ALTS.has(a) || /\.(jpe?g|png|webp|gif)$/i.test(img.alt.trim());
    }).length;
    if (missing === 0) add("images", "good", "Hình ảnh đã có mô tả (alt text).");
    else
      add(
        "images",
        "bad",
        `${missing}/${body.images.length} ảnh chưa có mô tả (alt text). Sửa chữ trong ![...] thành mô tả ảnh, ví dụ ![Cánh đồng lúa Thái Bình](...).`,
      );
  }

  // --- tiêu đề & mô tả trên Google ---
  const tl = [...seoTitle].length;
  const fixTitle = (input.seoTitle ?? "").trim() ? "" : " Nhập ô Tiêu đề SEO ngắn hơn.";
  const [tMin, tMax] = SEO_TITLE_RANGE;
  if (!tl) add("seo-title-len", "bad", "Chưa có tiêu đề.");
  else if (tl >= tMin && tl <= tMax) add("seo-title-len", "good", `Tiêu đề SEO dài ${tl} ký tự, vừa đẹp.`);
  else if (tl < tMin) add("seo-title-len", tl >= 35 ? "ok" : "bad", `Tiêu đề SEO hơi ngắn (${tl} ký tự). Nên ${tMin}–${tMax} ký tự.`);
  else add("seo-title-len", tl <= 70 ? "ok" : "bad", `Tiêu đề SEO dài ${tl} ký tự, Google sẽ cắt bớt. Nên ${tMin}–${tMax} ký tự.${fixTitle}`);

  const dl = [...desc].length;
  const [dMin, dMax] = SEO_DESC_RANGE;
  if (!dl) add("seo-desc-len", "bad", "Chưa có mô tả SEO (hoặc mô tả ngắn). Google sẽ tự lấy một đoạn bất kỳ trong bài.");
  else if (dl >= dMin && dl <= dMax) add("seo-desc-len", "good", `Mô tả SEO dài ${dl} ký tự, vừa đẹp.`);
  else if (dl < dMin) add("seo-desc-len", dl >= 70 ? "ok" : "bad", `Mô tả SEO hơi ngắn (${dl} ký tự). Nên ${dMin}–${dMax} ký tự.`);
  else add("seo-desc-len", dl <= 200 ? "ok" : "bad", `Mô tả SEO dài ${dl} ký tự, Google sẽ cắt bớt. Nên ${dMin}–${dMax} ký tự.`);

  // --- liên kết ---
  const internal = body.links.filter((l) => isInternal(l, host)).length;
  const external = body.links.filter((l) => /^(https?:)?\/\//i.test(l) && !isInternal(l, host)).length;
  if (internal > 0) add("link-internal", "good", `Có ${internal} link tới trang khác của web.`);
  else add("link-internal", "ok", "Chưa có link nội bộ. Nên dẫn tới sản phẩm hoặc bài viết khác trên web.");
  if (external > 0) add("link-external", "good", `Có ${external} link ra nguồn bên ngoài.`);
  else add("link-external", "ok", "Chưa có link ra ngoài. Nên dẫn nguồn uy tín (báo, cơ quan nhà nước…) nếu có.");

  // --- đoạn văn ---
  const long = paras.filter((p) => countWords(p.text) > LONG_PARAGRAPH).length;
  if (paras.length > 0) {
    if (long === 0) add("paragraphs", "good", "Các đoạn văn đều ngắn gọn, dễ đọc.");
    else add("paragraphs", "ok", `Có ${long} đoạn dài hơn ${LONG_PARAGRAPH} từ. Nên tách nhỏ cho dễ đọc trên điện thoại.`);
  }

  const score = checks.length ? Math.round((checks.reduce((s, c) => s + WEIGHT[c.status], 0) / checks.length) * 100) : 0;
  return { score, checks, words };
}

/** Nhãn cho điểm tổng. */
export function scoreLabel(score: number): { status: SeoStatus; text: string } {
  if (score >= 80) return { status: "good", text: "Tốt" };
  if (score >= 50) return { status: "ok", text: "Tạm được" };
  return { status: "bad", text: "Cần sửa" };
}

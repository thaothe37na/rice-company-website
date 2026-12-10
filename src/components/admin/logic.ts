/** Hàm thuần của trang quản trị. Không import lúc chạy bằng "@/" để test được thẳng bằng `node --test`. */
import { todayVN } from "../../lib/catalog.ts";
import { slugify } from "../../lib/slug.ts";

/** Chữ trùng với đường dẫn có sẵn trong quản trị, không dùng làm slug. */
const RESERVED = ["moi"];

/** Tạo slug từ tên, trùng thì thêm -2, -3… */
export function uniqueSlug(name: string, taken: string[], fallback = "muc"): string {
  const used = new Set([...taken, ...RESERVED]);
  const base = slugify(name) || fallback;
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  return id;
}

/** Mã lô kế tiếp của năm. `last` là số lớn nhất từng cấp, để mã đã xoá không bị cấp lại cho lô khác. */
export function nextLotCode(codes: string[], year: string, last = 0): string {
  const max = codes.reduce((m, c) => {
    const hit = /^LS-(\d{4})-(\d+)$/.exec(c);
    return hit && hit[1] === year ? Math.max(m, Number(hit[2])) : m;
  }, last);
  return `LS-${year}-${String(max + 1).padStart(4, "0")}`;
}

/** Một ô CSV. Excel coi ô bắt đầu bằng = + - @ là công thức, nên thêm dấu ' phía trước. */
export function csvCell(v: string): string {
  const s = /^[\s]*[=+\-@]/.test(v) || /^[\t\r]/.test(v) ? `'${v}` : v;
  return `"${s.replace(/"/g, '""')}"`;
}
/** Có BOM để Excel đọc đúng tiếng Việt. */
export const toCsv = (rows: string[][]) => `﻿${rows.map((r) => r.map(csvCell).join(",")).join("\r\n")}\r\n`;
/** 0904123456 -> "0904 123 456", để Excel không hiểu là số rồi bỏ mất số 0 đầu. */
export const phoneText = (p: string) => (/^0\d{9}$/.test(p) ? `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : p);

export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const out = [...arr];
  const [x] = out.splice(from, 1);
  out.splice(to, 0, x);
  return out;
}
/** Xếp lại theo danh sách khoá; mục lạ (vừa thêm ở máy khác) giữ ở cuối. */
export function orderBy<T>(list: T[], keys: string[], keyOf: (x: T) => string): T[] {
  const at = new Map(keys.map((k, i) => [k, i]));
  return list
    .map((x, i) => ({ x, r: at.get(keyOf(x)) ?? keys.length + i }))
    .sort((a, b) => a.r - b.r)
    .map(({ x }) => x);
}

type Pt = { x: number; y: number };
/** Tâm từng tỉnh trên bản đồ minh hoạ (phần trăm). */
const CENTER: Record<string, Pt> = {
  "Hà Nội": { x: 26, y: 20 },
  "Hưng Yên": { x: 49, y: 56 },
  "Hải Phòng": { x: 80, y: 38 },
  "Ninh Bình": { x: 24, y: 80 },
  "Quảng Ninh": { x: 86, y: 14 },
};
/** Chỗ đặt ghim cho đại lý mới: quanh tâm tỉnh, cách các ghim khác để không đè lên nhau. */
export function placePin(prov: string, others: Pt[], gap = 9): Pt {
  const c = CENTER[prov] ?? { x: 50, y: 50 };
  let best = c;
  let far = -1;
  for (let i = 0; i < 90; i++) {
    const r = 2.6 * Math.sqrt(i);
    const a = i * 2.39996; // góc vàng: rải đều quanh tâm
    const p = {
      x: Math.round(Math.min(94, Math.max(6, c.x + r * Math.cos(a)))),
      y: Math.round(Math.min(92, Math.max(8, c.y + r * Math.sin(a)))),
    };
    const d = others.reduce((m, o) => Math.min(m, Math.hypot(o.x - p.x, o.y - p.y)), Infinity);
    if (d >= gap) return p;
    if (d > far) [best, far] = [p, d];
  }
  return best;
}

// ---------- ngày, chữ ----------
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 864e5;
export const addDays = (iso: string, n: number) => new Date((day(iso) + n) * 864e5).toISOString().slice(0, 10);
const clock = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** "09:40" (hôm nay), "Hôm qua", "3 ngày trước", "02/09/2026" theo giờ Việt Nam. */
export function ago(iso: string, today: string): string {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return "";
  const d = todayVN(t);
  const n = day(today) - day(d);
  if (n <= 0) return clock.format(t);
  if (n === 1) return "Hôm qua";
  return n < 7 ? `${n} ngày trước` : d.split("-").reverse().join("/");
}
/** "09:40 ngày 10/12/2026" */
export function fullTime(iso: string): string {
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? "" : `${clock.format(t)} ngày ${todayVN(t).split("-").reverse().join("/")}`;
}

export type Range = readonly [number, number];
export const SEO_T: Range = [30, 60];
export const SEO_D: Range = [70, 160];
export const lenState = (n: number, [lo, hi]: Range) => (n > hi ? "over" : n < lo ? "short" : "ok");
export const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// ---------- đường dẫn, mã theo dõi ----------
/** Chỉ nhận http(s)://… hoặc /… của web này; "//x" và "/\x" trình duyệt hiểu là trang khác nên bỏ. */
export const isLink = (v: string) => /^(https?:\/\/[^\s\\"'<>]+|\/(?![/\\])[^\s\\"'<>]*)$/.test(v);
/** Ảnh, file: trong web hoặc https. */
export const isFile = (v: string) => /^https:\/\//.test(v) ? isLink(v) : /^\/(img|uploads)\/[\w./-]+$/.test(v) && !v.includes("..");
export const isDate = (v: string) => /^20\d{2}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(day(v)) && addDays(v, 0) === v;

export type TrackKey = "ga4" | "pixel" | "gsc";
export const TRACK_RX: Record<TrackKey, RegExp> = { ga4: /^G-[A-Z0-9]{4,20}$/, pixel: /^\d{8,20}$/, gsc: /^[A-Za-z0-9_-]{10,100}$/ };
/** Dán cả thẻ <meta … content="mã"> của Google Search Console cũng lấy đúng mã. */
export function trackNorm(k: TrackKey, v: string): string {
  if (k === "ga4") return v.trim().toUpperCase();
  if (k === "pixel") return v.replace(/\s/g, "");
  return (/content\s*=\s*["']([^"']*)["']/i.exec(v)?.[1] ?? v).trim().replace(/^google-site-verification=/, "");
}

// ---------- tem QR ----------
/** Tem in: mã QR, dưới là mã lô. Vẽ bằng véc-tơ nên phóng to không vỡ. */
export function labelSvg(code: string, size: number, dark: (row: number, col: number) => boolean): string {
  const quiet = 4; // viền trắng tối thiểu để máy quét đọc được
  const w = size + quiet * 2;
  const font = w * 0.115;
  const h = w + font * 1.25;
  let d = "";
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) {
      if (!dark(r, c)) continue;
      const from = c;
      while (c + 1 < size && dark(r, c + 1)) c++;
      d += `M${from + quiet} ${r + quiet}h${c - from + 1}v1H${from + quiet}z`;
    }
  const mm = 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${mm}mm" height="${((mm * h) / w).toFixed(2)}mm" viewBox="0 0 ${w} ${h.toFixed(2)}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000" shape-rendering="crispEdges"/><text x="${w / 2}" y="${(w + font * 0.35).toFixed(2)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${font.toFixed(2)}" fill="#000">${code}</text></svg>`;
}

import type { PromoStatus } from "@/lib/catalog";
import type { Article, Lead, LeadKind } from "@/lib/types";

export const LEAD_SRC: Record<LeadKind, { name: string; short: string; dot: string }> = {
  quote: { name: "Báo giá", short: "Báo giá", dot: "var(--green)" },
  popup: { name: "Popup", short: "Popup", dot: "var(--cao-cap-dot)" },
  dealer: { name: "Đăng ký đại lý", short: "Đại lý", dot: "var(--bep-an-dot)" },
  callback: { name: "Nhờ gọi lại", short: "Gọi lại", dot: "var(--muted)" },
};
/** Một dòng tóm tắt khách cần gì. */
export const leadWhat = (l: Lead) => [l.rice || l.type, l.qty || l.place].filter(Boolean).join(" · ") || l.note || l.phone;

/** [chữ, màu nhãn] */
export const PROMO_ST: Record<PromoStatus, [string, string]> = { now: ["Đang diễn ra", "pub"], soon: ["Sắp tới", "sch"], ended: ["Đã kết thúc", "draft"] };
export type NewsStatus = "pub" | "sch" | "draft";
export const NEWS_ST: Record<NewsStatus, string> = { pub: "Đã đăng", sch: "Hẹn giờ", draft: "Bản nháp" };
export const newsStatus = (n: Pick<Article, "status" | "date">, today: string): NewsStatus => (n.status === "draft" ? "draft" : n.date > today ? "sch" : "pub");

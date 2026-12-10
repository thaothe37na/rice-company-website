import { uniqueSlug } from "@/components/admin/logic";
import { parseArticle } from "@/components/admin/validate";
import { todayVN } from "@/lib/catalog";
import { updateList } from "@/lib/data";
import { slugify } from "@/lib/slug";
import type { Article } from "@/lib/types";
import { at, Fail, idOf, must, write } from "../_lib/guard";

const GONE = "Bài viết này không có hoặc đã bị xoá.";
/** Người soạn tự gõ đường dẫn thì phải dùng đúng đường dẫn đó, trùng thì báo; để trống thì tự tạo. */
function pickSlug(want: string, title: string, others: Article[]): string {
  const taken = others.map((n) => n.slug);
  const s = slugify(want);
  if (!s) return uniqueSlug(title, taken, "bai-viet");
  if (uniqueSlug(s, taken) !== s) throw new Fail(422, "Đường dẫn bị trùng", { slug: "Đường dẫn này đã có bài khác dùng." });
  return s;
}

export const POST = write(async (b) => {
  const item = must(parseArticle(b.item));
  let slug = "";
  await updateList("news", (cur) => {
    slug = pickSlug(idOf(b.newSlug), item.title, cur);
    return [{ slug, ...item }, ...cur];
  });
  return { slug };
});

export const PUT = write(async (b) => {
  let slug = idOf(b.slug);
  const item = must(parseArticle(b.item));
  await updateList("news", (cur) => {
    const i = at(cur, (n) => n.slug === slug, GONE);
    // Bài đã lên web giữ nguyên đường dẫn để link đã chia sẻ không hỏng
    const live = cur[i].status === "pub" && cur[i].date <= todayVN();
    if (!live && b.newSlug) slug = pickSlug(idOf(b.newSlug), item.title, cur.toSpliced(i, 1));
    return cur.with(i, { slug, ...item });
  });
  return { slug };
});

export const DELETE = write(async (b) => {
  const slug = idOf(b.slug);
  await updateList("news", (cur) => cur.toSpliced(at(cur, (n) => n.slug === slug, GONE), 1));
  return {};
});

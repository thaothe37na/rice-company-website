import { uniqueSlug } from "@/components/admin/logic";
import { parsePromo } from "@/components/admin/validate";
import { updateList } from "@/lib/data";
import type { Promo } from "@/lib/types";
import { at, Fail, idOf, must, write } from "../_lib/guard";

const GONE = "Chương trình này không có hoặc đã bị xoá.";
/** Chỉ một chương trình nổi bật. */
const onlyOne = (list: Promo[], id: string) => list.map((p) => (p.id === id || !p.featured ? p : { ...p, featured: false }));

export const POST = write(async (b) => {
  const item = must(parsePromo(b.item));
  return {
    list: await updateList("promos", (cur) => {
      const id = uniqueSlug(item.title, cur.map((p) => p.id), "khuyen-mai");
      return [{ id, ...item }, ...(item.featured ? onlyOne(cur, id) : cur)];
    }),
  };
});

export const PUT = write(async (b) => {
  const id = idOf(b.id);
  const item = must(parsePromo(b.item));
  return {
    list: await updateList("promos", (cur) => {
      const next = cur.with(at(cur, (p) => p.id === id, GONE), { id, ...item });
      return item.featured ? onlyOne(next, id) : next;
    }),
  };
});

export const PATCH = write(async (b) => {
  const id = idOf(b.id);
  return {
    list: await updateList("promos", (cur) => {
      const i = at(cur, (p) => p.id === id, GONE);
      if (b.featured === true) {
        if (!cur[i].cta.label) throw new Fail(422, "Chương trình nổi bật cần chữ trên nút. Bấm Sửa để điền trước.");
        return onlyOne(cur.with(i, { ...cur[i], featured: true }), id);
      }
      return typeof b.hidden === "boolean" ? cur.with(i, { ...cur[i], hidden: b.hidden }) : cur;
    }),
  };
});

export const DELETE = write(async (b) => {
  const id = idOf(b.id);
  return { list: await updateList("promos", (cur) => cur.toSpliced(at(cur, (p) => p.id === id, GONE), 1)) };
});

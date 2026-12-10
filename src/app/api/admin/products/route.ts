import { orderBy, uniqueSlug } from "@/components/admin/logic";
import { parseProduct } from "@/components/admin/validate";
import { readList, updateList } from "@/lib/data";
import { at, Fail, idOf, keysOf, must, write } from "../_lib/guard";

const GONE = "Sản phẩm này không có hoặc đã bị xoá.";

export const POST = write(async (b) => {
  const item = must(parseProduct(b.item, b.draft === true));
  let slug = "";
  const list = await updateList("products", (cur) => {
    slug = uniqueSlug(item.name, cur.map((p) => p.slug), "san-pham");
    return [...cur, { slug, ...item }];
  });
  return { list, slug };
});

/** Đổi tên vẫn giữ slug cũ để link và tem đã in không hỏng. */
export const PUT = write(async (b) => {
  const slug = idOf(b.slug);
  const item = must(parseProduct(b.item));
  const list = await updateList("products", (cur) => cur.with(at(cur, (p) => p.slug === slug, GONE), { slug, ...item }));
  return { list, slug };
});

export const PATCH = write(async (b) => {
  if (b.order) return { list: await updateList("products", (cur) => orderBy(cur, keysOf(b.order), (p) => p.slug)) };
  const slug = idOf(b.slug);
  const list = await updateList("products", (cur) => {
    const i = at(cur, (p) => p.slug === slug, GONE);
    const p = { ...cur[i] };
    if (typeof b.offMenu === "boolean") p.offMenu = b.offMenu;
    if (typeof b.hidden === "boolean") p.hidden = b.hidden;
    if (b.hidden === false && (!p.short || !p.packs.length))
      throw new Fail(422, "Sản phẩm còn thiếu mô tả ngắn hoặc quy cách. Bấm Sửa để điền trước khi hiện.");
    return cur.with(i, p);
  });
  return { list };
});

export const DELETE = write(async (b) => {
  const slug = idOf(b.slug);
  const used = (await readList("lots")).filter((l) => l.product === slug).length;
  if (used) throw new Fail(409, `Có ${used} mã lô đang dùng sản phẩm này. Tắt Hiển thị thay vì xoá để tem đã in vẫn tra được.`);
  const list = await updateList("products", (cur) => cur.toSpliced(at(cur, (p) => p.slug === slug, GONE), 1));
  return { list };
});

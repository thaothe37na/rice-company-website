import { randomBytes } from "crypto";
import { orderBy } from "@/components/admin/logic";
import { parseSlide } from "@/components/admin/validate";
import { updateList } from "@/lib/data";
import type { Slide } from "@/lib/types";
import { at, Fail, idOf, keysOf, must, write } from "../_lib/guard";

const GONE = "Slide này không có hoặc đã bị xoá.";
const keepOne = (list: Slide[]) => {
  if (!list.some((s) => s.on)) throw new Fail(409, "Trang chủ cần ít nhất 1 slide đang bật");
  return list;
};

export const POST = write(async (b) => {
  const item = must(parseSlide(b.item));
  return { list: await updateList("slides", (cur) => [...cur, { id: `s-${randomBytes(5).toString("hex")}`, ...item, on: false }]) };
});

export const PUT = write(async (b) => {
  const id = idOf(b.id);
  const item = must(parseSlide(b.item));
  return {
    list: await updateList("slides", (cur) => {
      const i = at(cur, (s) => s.id === id, GONE);
      return cur.with(i, { ...cur[i], ...item });
    }),
  };
});

export const PATCH = write(async (b) => {
  if (b.order) return { list: await updateList("slides", (cur) => orderBy(cur, keysOf(b.order), (s) => s.id)) };
  const id = idOf(b.id);
  return {
    list: await updateList("slides", (cur) => {
      const i = at(cur, (s) => s.id === id, GONE);
      return typeof b.on === "boolean" ? keepOne(cur.with(i, { ...cur[i], on: b.on })) : cur;
    }),
  };
});

export const DELETE = write(async (b) => {
  const id = idOf(b.id);
  return { list: await updateList("slides", (cur) => keepOne(cur.toSpliced(at(cur, (s) => s.id === id, GONE), 1))) };
});

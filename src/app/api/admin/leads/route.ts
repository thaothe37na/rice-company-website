import { updateList } from "@/lib/data";
import { at, idOf, write } from "../_lib/guard";

const GONE = "Yêu cầu này không có hoặc đã bị xoá.";

export const PATCH = write(async (b) => {
  const id = idOf(b.id);
  return {
    list: await updateList("leads", (cur) => {
      const i = at(cur, (l) => l.id === id, GONE);
      return cur.with(i, { ...cur[i], handled: b.handled === true });
    }),
  };
});

export const DELETE = write(async (b) => {
  const id = idOf(b.id);
  return { list: await updateList("leads", (cur) => cur.toSpliced(at(cur, (l) => l.id === id, GONE), 1)) };
});

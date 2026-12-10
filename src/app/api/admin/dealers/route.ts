import { placePin, uniqueSlug } from "@/components/admin/logic";
import { parseDealer } from "@/components/admin/validate";
import { PROVINCES } from "@/lib/catalog";
import { updateList } from "@/lib/data";
import type { Dealer } from "@/lib/types";
import { at, Fail, idOf, must, write } from "../_lib/guard";

const GONE = "Đại lý này không có hoặc đã bị xoá.";
function checkProv(prov: string, cur: Dealer[]) {
  if (!PROVINCES.includes(prov) && !cur.some((d) => d.prov === prov))
    throw new Fail(422, "Tỉnh, thành chưa có trong danh sách", { prov: "Chọn tỉnh, thành trong danh sách." });
}

export const POST = write(async (b) => {
  const item = must(parseDealer(b.item));
  return {
    list: await updateList("dealers", (cur) => {
      checkProv(item.prov, cur);
      return [{ id: uniqueSlug(item.name, cur.map((d) => d.id), "dai-ly"), ...item, ...placePin(item.prov, cur) }, ...cur];
    }),
  };
});

export const PUT = write(async (b) => {
  const id = idOf(b.id);
  const item = must(parseDealer(b.item));
  return {
    list: await updateList("dealers", (cur) => {
      const i = at(cur, (d) => d.id === id, GONE);
      checkProv(item.prov, cur);
      const old = cur[i];
      const pin = old.prov === item.prov ? { x: old.x, y: old.y } : placePin(item.prov, cur.toSpliced(i, 1));
      return cur.with(i, { id, ...item, ...pin });
    }),
  };
});

export const PATCH = write(async (b) => {
  const id = idOf(b.id);
  return {
    list: await updateList("dealers", (cur) => {
      const i = at(cur, (d) => d.id === id, GONE);
      return typeof b.hidden === "boolean" ? cur.with(i, { ...cur[i], hidden: b.hidden }) : cur;
    }),
  };
});

export const DELETE = write(async (b) => {
  const id = idOf(b.id);
  return { list: await updateList("dealers", (cur) => cur.toSpliced(at(cur, (d) => d.id === id, GONE), 1)) };
});

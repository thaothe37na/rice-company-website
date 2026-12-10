import { nextLotCode } from "@/components/admin/logic";
import { parseLot } from "@/components/admin/validate";
import { todayVN } from "@/lib/catalog";
import { readList, updateList } from "@/lib/data";
import { read, update } from "@/lib/store";
import { at, Fail, idOf, must, write } from "../_lib/guard";

const GONE = "Mã lô này không có hoặc đã bị xoá.";
const SEQ = "lot-seq"; // số lớn nhất từng cấp theo năm, giữ lại cả khi lô đã xoá
type Seq = Record<string, number>;

async function checkProduct(slug: string) {
  if (!(await readList("products")).some((p) => p.slug === slug)) throw new Fail(422, "Còn thông tin chưa đúng", { product: "Sản phẩm này không còn, chọn sản phẩm khác." });
}

export const POST = write(async (b) => {
  const item = must(parseLot(b.item));
  await checkProduct(item.product);
  const year = todayVN().slice(0, 4);
  let code = "";
  const list = await updateList("lots", async (cur) => {
    code = nextLotCode(cur.map((l) => l.code), year, (await read<Seq>(SEQ, {}))[year] ?? 0);
    const n = Number(code.split("-")[2]);
    await update<Seq>(SEQ, {}, (s) => ({ ...s, [year]: n }));
    return [{ code, ...item, scans: 0 }, ...cur];
  });
  return { list, code };
});

export const PUT = write(async (b) => {
  const code = idOf(b.code);
  const item = must(parseLot(b.item));
  await checkProduct(item.product);
  return {
    list: await updateList("lots", (cur) => {
      const i = at(cur, (l) => l.code === code, GONE);
      return cur.with(i, { ...cur[i], ...item });
    }),
  };
});

export const DELETE = write(async (b) => {
  const code = idOf(b.code);
  return {
    list: await updateList("lots", async (cur) => {
      const i = at(cur, (l) => l.code === code, GONE);
      // Xoá lô mới nhất rồi tạo lô khác thì mã phải nhảy tiếp: tem cũ có thể đã dán lên bao
      const [, year, n] = /^LS-(\d{4})-(\d+)$/.exec(code) ?? [];
      if (year) await update<Seq>(SEQ, {}, (s) => ({ ...s, [year]: Math.max(s[year] ?? 0, Number(n)) }));
      return cur.toSpliced(i, 1);
    }),
  };
});

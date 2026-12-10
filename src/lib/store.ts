import { promises as fs } from "fs";
import path from "path";

/**
 * Lưu mỗi loại dữ liệu vào một file JSON trong data/site (volume của server).
 * Web chạy một container nên chỉ cần xếp hàng các lần ghi trong bộ nhớ.
 */
const DIR = process.env.DATA_DIR || path.join(process.cwd(), "data", "site");
const fileOf = (name: string) => path.join(DIR, `${name}.json`);

const queues: Map<string, Promise<unknown>> = ((globalThis as { __siteQueues?: Map<string, Promise<unknown>> }).__siteQueues ??= new Map());

export async function read<T>(name: string, seed: T): Promise<T> {
  let raw: string;
  try {
    raw = await fs.readFile(fileOf(name), "utf-8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(seed);
    throw e;
  }
  return JSON.parse(raw) as T; // file hỏng thì báo lỗi, không lặng lẽ ghi đè bằng dữ liệu mẫu
}

/** Đọc, sửa, ghi nối tiếp nhau để hai lần lưu cùng lúc không đè mất nhau. */
export function update<T>(name: string, seed: T, fn: (cur: T) => T | Promise<T>): Promise<T> {
  const run = (queues.get(name) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const next = await fn(await read(name, seed));
    await fs.mkdir(DIR, { recursive: true });
    const tmp = `${fileOf(name)}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, "utf-8");
    await fs.rename(tmp, fileOf(name)); // ghi xong mới thay file, mất điện giữa chừng không hỏng dữ liệu
    return next;
  });
  queues.set(name, run);
  return run;
}

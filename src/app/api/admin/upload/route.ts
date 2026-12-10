import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { deny, json } from "../_lib/guard";

export const runtime = "nodejs";

const MB = 1024 * 1024;
const IMAGES = new Set(["png", "jpeg", "webp", "heif"]); // avif đọc ra là "heif"

/** Nhận ảnh (đổi sang WebP) hoặc PDF. Tên file do web tự đặt, không dùng tên người gửi. */
export async function POST(request: Request) {
  const no = await deny(request);
  if (no) return no;
  if (Number(request.headers.get("content-length") ?? 0) > 11 * MB) return json({ error: "File quá lớn. Ảnh tối đa 8MB, PDF tối đa 10MB." }, 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json({ error: "Thiếu file" }, 400);
  const input = Buffer.from(await file.arrayBuffer());

  let out: Buffer;
  let ext: string;
  if (input.subarray(0, 5).toString("latin1") === "%PDF-") {
    if (file.size > 10 * MB) return json({ error: "PDF vượt 10MB" }, 400);
    [out, ext] = [input, "pdf"];
  } else {
    if (file.size > 8 * MB) return json({ error: "Ảnh vượt 8MB" }, 400);
    // Ảnh slide rộng 2400px; ảnh khác 1600px là đủ
    const max = form?.get("wide") === "1" ? 2400 : 1600;
    try {
      const img = sharp(input, { limitInputPixels: 60_000_000 });
      if (!IMAGES.has((await img.metadata()).format ?? "")) return json({ error: "Chỉ nhận ảnh PNG, JPG, WebP, AVIF hoặc file PDF" }, 400);
      out = await img.rotate().resize({ width: max, height: max, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    } catch {
      return json({ error: "Không đọc được file này. Chọn ảnh PNG, JPG, WebP hoặc file PDF." }, 400);
    }
    ext = "webp";
  }

  const name = `${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), out);
  return json({ ok: true, url: `/uploads/${name}` });
}

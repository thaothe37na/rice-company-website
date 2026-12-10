import { createReadStream, promises as fs } from "fs";
import path from "path";
import { Readable } from "stream";

export const runtime = "nodejs";

/**
 * File tải lên khi web đang chạy: Next bản production chỉ phục vụ file có sẵn lúc build,
 * nên thư mục public/uploads phải đọc qua đây.
 */
const NAME = /^\d{10,16}-[0-9a-f]{8,32}\.(webp|pdf)$/;
const TYPE = { webp: "image/webp", pdf: "application/pdf" } as const;

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const ext = NAME.exec(name)?.[1] as keyof typeof TYPE | undefined;
  if (!ext) return new Response("Not found", { status: 404 });
  const file = path.join(process.cwd(), "public", "uploads", name);
  const stat = await fs.stat(file).catch(() => null);
  if (!stat?.isFile()) return new Response("Not found", { status: 404 });
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
    headers: {
      "Content-Type": TYPE[ext],
      "Content-Length": String(stat.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}

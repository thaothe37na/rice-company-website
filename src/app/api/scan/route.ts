import { NextResponse } from "next/server";
import { countScan, readLot } from "@/lib/data";
import { blockedFor, clientIp, hit } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/same-origin";

/** Đếm lượt quét. Một người mở lại cùng mã trong 1 giờ chỉ tính một lần, tránh báo động nhầm. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  const { code } = ((await req.json().catch(() => null)) ?? {}) as { code?: unknown };
  const lot = typeof code === "string" && /^LS-\d{4}-\d{3,6}$/.test(code) ? await readLot(code) : undefined;
  if (!lot) return NextResponse.json({ ok: false }, { status: 404 });
  const key = `scan:${clientIp(req)}:${lot.code}`;
  let scans = lot.scans;
  if (blockedFor(key, 1) === 0) {
    hit(key, 60 * 60 * 1000);
    scans = (await countScan(lot.code)).find((l) => l.code === lot.code)?.scans ?? scans;
  }
  return NextResponse.json({ ok: true, scans });
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";
import { readSubmissions, writeSubmissions, type Submission } from "@/lib/submissions";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  return NextResponse.json(await readSubmissions());
}

export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  const list: Submission[] = [];
  for (const raw of body) {
    if (!raw || typeof raw !== "object") continue;
    const o = raw as Record<string, unknown>;
    const id = typeof o.id === "string" ? o.id : "";
    const name = typeof o.name === "string" ? o.name.trim() : "";
    if (!id || !name) continue;
    list.push({
      id,
      name,
      phone: typeof o.phone === "string" ? o.phone.trim() : "",
      need: typeof o.need === "string" ? o.need.trim() : "",
      createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString(),
      handled: Boolean(o.handled),
    });
  }

  await writeSubmissions(list);
  return NextResponse.json({ ok: true, list });
}

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { parseSeo } from "@/lib/seo";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";
import { readNews, writeNews, type Post } from "@/lib/news";
import { slugify } from "@/lib/slug";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  return NextResponse.json(await readNews());
}

export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  const list: Post[] = [];
  for (const raw of body) {
    if (!raw || typeof raw !== "object") continue;
    const o = raw as Record<string, unknown>;
    const title = typeof o.title === "string" ? o.title.trim() : "";
    if (!title) continue;
    const body = typeof o.body === "string" ? o.body.trim() : "";
    const image = typeof o.image === "string" ? o.image.trim() : "";
    const seo = parseSeo(o.seo);
    list.push({
      slug: (typeof o.slug === "string" && slugify(o.slug)) || slugify(title),
      title,
      category: typeof o.category === "string" ? o.category.trim() : "",
      date: typeof o.date === "string" ? o.date.trim() : "",
      excerpt: typeof o.excerpt === "string" ? o.excerpt.trim() : "",
      ...(body ? { body } : {}),
      ...(image ? { image } : {}),
      ...(seo ? { seo } : {}),
    });
  }

  await writeNews(list);
  revalidatePath("/");
  revalidatePath("/tin-tuc");
  for (const p of list) revalidatePath(`/tin-tuc/${p.slug}`);
  return NextResponse.json({ ok: true, list });
}

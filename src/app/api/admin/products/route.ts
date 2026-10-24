import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { parseSeo } from "@/lib/seo";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";
import { readProducts, writeProducts, type Product } from "@/lib/products";
import { groups } from "@/content/products";
import { slugify } from "@/lib/slug";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((s) => s.trim()).filter(Boolean) : [];
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  return NextResponse.json({ products: await readProducts(), groups });
}

export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  const groupSlugs = new Set(groups.map((g) => g.slug));
  const list: Product[] = [];
  for (const raw of body) {
    if (!raw || typeof raw !== "object") continue;
    const o = raw as Record<string, unknown>;
    const name = str(o.name);
    if (!name) continue;
    const group = str(o.group);
    const seo = parseSeo(o.seo);
    list.push({
      slug: str(o.slug) || slugify(name),
      name,
      group: groupSlugs.has(group) ? group : groups[0].slug,
      tagline: str(o.tagline),
      desc: str(o.desc),
      specs: strArray(o.specs),
      origin: str(o.origin),
      certifications: strArray(o.certifications),
      trace: str(o.trace),
      ...(str(o.image) ? { image: str(o.image) } : {}),
      ...(seo ? { seo } : {}),
    });
  }

  await writeProducts(list);
  revalidatePath("/");
  revalidatePath("/san-pham");
  for (const p of list) revalidatePath(`/san-pham/${p.slug}`);
  return NextResponse.json({ ok: true, products: list });
}

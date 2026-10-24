import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";
import { pagesSeed, type SiteContent } from "@/content/pages";
import { readContent, writeContent } from "@/lib/content";
import { SEO_PAGES } from "@/content/seo-pages";
import { parseSeo } from "@/lib/seo";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}
function arr(v: unknown, fallback: string[]): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((s) => s.trim()) : fallback;
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  return NextResponse.json(await readContent());
}

export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const o = body as Record<string, unknown>;
  const home = (o.home ?? {}) as Record<string, unknown>;
  const about = (o.about ?? {}) as Record<string, unknown>;
  const services = (o.services ?? {}) as Record<string, unknown>;

  const stats = (Array.isArray(o.stats) ? o.stats : [])
    .map((s) => s as Record<string, unknown>)
    .filter((s) => str(s.label))
    .map((s) => ({ value: str(s.value), label: str(s.label) }));
  const certifications = (Array.isArray(o.certifications) ? o.certifications : [])
    .map((c) => c as Record<string, unknown>)
    .filter((c) => str(c.name))
    .map((c) => ({ name: str(c.name), note: str(c.note) }));
  const items = (Array.isArray(services.items) ? services.items : [])
    .map((s) => s as Record<string, unknown>)
    .filter((s) => str(s.title))
    .map((s) => ({ tag: str(s.tag), title: str(s.title), desc: str(s.desc) }));

  const seoIn = (o.seo ?? {}) as Record<string, unknown>;
  const seo: SiteContent["seo"] = {};
  for (const { key } of SEO_PAGES) {
    const v = parseSeo(seoIn[key]);
    if (v) seo[key] = v;
  }

  const content: SiteContent = {
    home: {
      heroTitle: str(home.heroTitle, pagesSeed.home.heroTitle),
      heroTitleAccent: str(home.heroTitleAccent, pagesSeed.home.heroTitleAccent),
      heroLede: str(home.heroLede, pagesSeed.home.heroLede),
      ctaPrimary: str(home.ctaPrimary, pagesSeed.home.ctaPrimary),
      ctaSecondary: str(home.ctaSecondary, pagesSeed.home.ctaSecondary),
      videoUrl: str(home.videoUrl),
    },
    stats: stats.length ? stats : pagesSeed.stats,
    certifications: certifications.length ? certifications : pagesSeed.certifications,
    partners: arr(o.partners, pagesSeed.partners),
    about: {
      title: str(about.title, pagesSeed.about.title),
      lead: str(about.lead, pagesSeed.about.lead),
      points: arr(about.points, pagesSeed.about.points),
    },
    services: {
      heading: str(services.heading, pagesSeed.services.heading),
      lead: str(services.lead, pagesSeed.services.lead),
      items: items.length ? items : pagesSeed.services.items,
    },
    seo,
  };

  await writeContent(content);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, content });
}

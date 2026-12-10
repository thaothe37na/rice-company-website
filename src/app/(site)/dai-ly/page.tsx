import type { Metadata } from "next";
import Dealers from "@/components/company/dealers";
import { DEALER_TYPES } from "@/lib/catalog";
import { publicDealers, readSettings } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 40) : "");

export async function generateMetadata({ searchParams }: PageProps<"/dai-ly">): Promise<Metadata> {
  const prov = one((await searchParams).tinh);
  return prov ? { title: `Đại lý tại ${prov}`, alternates: { canonical: "/dai-ly" } } : pageSeo("dai-ly");
}

export default async function DealersPage({ searchParams }: PageProps<"/dai-ly">) {
  const q = await searchParams;
  const type = one(q.loai);
  const [dealers, settings] = await Promise.all([publicDealers(), readSettings()]);
  return <Dealers dealers={dealers} prov={one(q.tinh)} type={DEALER_TYPES.some((t) => t === type) ? type : ""} hotline={settings.contact.hotline} />;
}

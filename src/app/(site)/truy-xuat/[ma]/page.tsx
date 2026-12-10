import { cache } from "react";
import type { Metadata } from "next";
import QRCode from "qrcode";
import ScanProvider from "@/components/trace/scans";
import { ResultView, WarnView, WrongCodeView } from "@/components/trace/views";
import { SCAN_WARN, normCode } from "@/lib/catalog";
import { readList, readLot, readSettings, sampleData } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

type Props = PageProps<"/truy-xuat/[ma]">;

const load = cache(async (ma: string) => {
  let raw = ma;
  try { raw = decodeURIComponent(ma); } catch { /* địa chỉ gõ sai ký tự % thì giữ nguyên */ }
  const code = normCode(raw).slice(0, 40);
  const lot = await readLot(code);
  const product = lot && (await readList("products")).find((p) => p.slug === lot.product);
  return { code, lot, product };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code, lot, product } = await load((await params).ma);
  const title = !lot ? "Không tìm thấy mã" : lot.scans > SCAN_WARN ? `Cảnh báo mã ${code}` : `Lô ${code} · ${product?.name ?? "Gạo Lam Sơn"}`;
  return { title, robots: { index: false } };
}

export default async function LotPage({ params, searchParams }: Props) {
  const { code, lot, product } = await load((await params).ma);
  const { xem } = await searchParams;
  const { contact } = await readSettings();
  if (!lot) {
    const samples = sampleData ? (await readList("lots")).slice(0, 4).map((l) => l.code) : [];
    return <div className="tx tx-pg-nf"><WrongCodeView code={code} samples={samples} contact={contact} /></div>;
  }
  const warn = lot.scans > SCAN_WARN;
  return (
    <ScanProvider code={lot.code} initial={lot.scans}>
      {warn && !xem
        ? <div className="tx tx-pg-warn"><WarnView lot={lot} product={product} contact={contact} /></div>
        : <div className="tx tx-pg-res"><ResultView lot={lot} product={product} warn={warn} qr={await QRCode.toDataURL(`${SITE_URL}/truy-xuat/${lot.code}`, { margin: 0, width: 320 })} /></div>}
    </ScanProvider>
  );
}

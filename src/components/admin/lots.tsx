"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { api } from "@/components/admin/api";
import { useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { labelSvg } from "@/components/admin/logic";
import { DelBtn, Dialog, Err, Field, Head, Lbl, Pick, useFilePick, useUpload } from "@/components/admin/ui";
import { useForm } from "@/components/admin/use-form";
import { type LotInput, parseLot } from "@/components/admin/validate";
import { useToast } from "@/components/shell/toast";
import { PACKS, SCAN_WARN, dmy, plain } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import type { Lot, Product } from "@/lib/types";

export type LotProduct = Pick<Product, "slug" | "name" | "packs">;
const lotUrl = (code: string) => `${SITE_URL}/truy-xuat/${code}`;
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const PAGE = 30;

function saveFile(name: string, blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** Tem QR thật: xem trước, tải PNG để dán vào file in, hoặc SVG cho nhà in. */
function LabelDialog({ code, onClose }: { code: string; onClose: () => void }) {
  const toast = useToast();
  const svg = useMemo(() => {
    const { modules } = QRCode.create(lotUrl(code), { errorCorrectionLevel: "M" });
    return labelSvg(code, modules.size, (r, c) => !!modules.get(r, c));
  }, [code]);
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const png = () => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas");
      c.width = 1200;
      c.height = Math.round((1200 * im.naturalHeight) / im.naturalWidth);
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      c.toBlob((b) => (b ? saveFile(`tem-${code}.png`, b) : toast("Chưa tạo được ảnh, tải bản SVG giúp nhé")), "image/png");
    };
    im.onerror = () => toast("Chưa tạo được ảnh, tải bản SVG giúp nhé");
    im.src = src;
  };
  return (
    <Dialog title={`Tem ${code}`} sub="In lên tem dán bao. Nên in mã rộng từ 2,5 cm trở lên, nền trắng, không kéo méo." onClose={onClose}>
      <div className="ad-label span2">
        <img src={src} alt={`Tem QR lô ${code}`} />
        <div>
          <p>Khách quét sẽ mở trang:<br /><a className="ad-link" href={`/truy-xuat/${code}`} target="_blank">{lotUrl(code)}</a></p>
          <div className="ad-label-b">
            <button type="button" className="ad-btn green" onClick={png}><Ic n="dl" s={16} w={2} />Tải ảnh PNG</button>
            <button type="button" className="ad-btn" onClick={() => saveFile(`tem-${code}.svg`, new Blob([svg], { type: "image/svg+xml" }))}><Ic n="dl" s={16} w={2} />Tải SVG cho nhà in</button>
          </div>
          <span className="ad-hint">Quét thử bằng điện thoại trước khi in số lượng lớn.</span>
        </div>
      </div>
    </Dialog>
  );
}

function LotDialog({ lot, lots, products, today, onClose, onSaved }: { lot?: Lot; lots: Lot[]; products: LotProduct[]; today: string; onClose: () => void; onSaved: (list: Lot[], code?: string) => void }) {
  const first = products[0];
  const { f, set, errs, submit, dirty, busy, toast } = useForm<LotInput>(
    lot ?? { product: first?.slug ?? "", pack: lc(first?.packs[0] ?? PACKS[0]), area: "", place: "", ha: 0, season: lots[0]?.season ?? "", sow: "", harvest: "", mill: "", packed: today, certNo: "", certUrl: "" },
    ".ad-dlg",
  );
  const pdf = useUpload();
  const pick = useFilePick((files) => pdf.send(files.slice(0, 1), "pdf", (url) => set({ certUrl: url })), { pdf: true });
  const packs = [...new Set([...(products.find((p) => p.slug === f.product)?.packs ?? PACKS).map(lc), f.pack])].filter(Boolean);
  const areas = [...new Map(lots.map((l) => [l.area, l])).values()];
  const save = () =>
    submit(parseLot(f), async (value) => {
      const r = await api<{ list: Lot[]; code?: string }>(lot ? "PUT" : "POST", "lots", { code: lot?.code, item: value });
      toast(lot ? `Đã lưu ${lot.code}` : `Đã tạo mã ${r.code}`);
      onSaved(r.list, r.code);
    });
  const date = (k: "sow" | "harvest" | "mill" | "packed", label: string) => <Field label={label} type="date" value={f[k]} err={errs[k]} onChange={(e) => set({ [k]: e.target.value })} />;
  return (
    <Dialog
      title={lot ? `Sửa lô ${lot.code}` : "Tạo mã lô"} sub={lot ? "Mã lô và tem đã in giữ nguyên, chỉ đổi thông tin trên trang kết quả." : "Web tự cấp mã kế tiếp. Thông tin dưới đây hiện khi khách quét tem."}
      save={lot ? "Lưu lô" : "Tạo mã lô"} busy={busy || pdf.busy} dirty={dirty} onClose={onClose} onSubmit={save}
    >
      <Pick label="Sản phẩm" value={f.product} err={errs.product} options={[...products.map((p) => [p.slug, p.name] as const), ...(products.some((p) => p.slug === f.product) ? [] : [[f.product, "Chọn sản phẩm"] as const])]}
        onChange={(e) => { const p = products.find((x) => x.slug === e.target.value); set({ product: e.target.value, pack: p?.packs.map(lc).includes(f.pack) ? f.pack : lc(p?.packs[0] ?? PACKS[0]) }); }} />
      <Pick label="Quy cách" value={f.pack} err={errs.pack} options={packs} onChange={(e) => set({ pack: e.target.value })} />
      <Field label="Vùng trồng" value={f.area} maxLength={120} list="ad-areas" placeholder="Đại điền Đông Hưng" err={errs.area} hint="Chọn vùng đã dùng thì web tự điền địa điểm và diện tích."
        onChange={(e) => { const a = areas.find((x) => x.area === e.target.value); set({ area: e.target.value, ...(a ? { place: a.place, ha: a.ha } : {}) }); }} />
      <datalist id="ad-areas">{areas.map((a) => <option key={a.area} value={a.area} />)}</datalist>
      <Field label="Diện tích (ha)" inputMode="decimal" value={f.ha ? String(f.ha) : ""} placeholder="42" err={errs.ha} onChange={(e) => set({ ha: e.target.value as unknown as number })} />
      <Field label="Địa điểm" span value={f.place} maxLength={160} placeholder="xã Nam Đông Hưng, Hưng Yên" onChange={(e) => set({ place: e.target.value })} />
      <Field label="Mùa vụ" span value={f.season} maxLength={60} placeholder="Vụ chiêm xuân 2026" onChange={(e) => set({ season: e.target.value })} />
      {date("sow", "Ngày gieo cấy")}
      {date("harvest", "Ngày thu hoạch")}
      {date("mill", "Ngày xay xát")}
      {date("packed", "Ngày đóng gói")}
      <Field label="Số phiếu kiểm nghiệm" value={f.certNo} maxLength={60} placeholder="KN-2026-0142" hint="Có số phiếu hoặc file thì trang kết quả ghi Kiểm nghiệm: Đạt." onChange={(e) => set({ certNo: e.target.value })} />
      <div className="ad-field"><span>File phiếu kiểm nghiệm</span>
        {f.certUrl
          ? <span className="ad-filerow"><a className="ad-tbtn" href={f.certUrl} target="_blank">Xem file</a><button type="button" className="ad-tbtn muted" onClick={() => set({ certUrl: "" })}>Gỡ</button></span>
          : <button type="button" className="ad-btn" onClick={pick.open} disabled={pdf.busy}><Ic n="upload" s={16} w={2} />{pdf.busy ? "Đang tải…" : "Chọn file PDF"}</button>}
        {pick.input}<Err>{errs.certUrl}</Err>
      </div>
    </Dialog>
  );
}

export default function Lots({ initial, products, today, openNew }: { initial: Lot[]; products: LotProduct[]; today: string; openNew: boolean }) {
  const [list, setList] = useSynced(initial);
  const [form, setForm] = useState<Lot | "new" | null>(openNew ? "new" : null);
  const [label, setLabel] = useState("");
  const [fresh, setFresh] = useState("");
  const [q, setQ] = useState("");
  const [max, setMax] = useState(PAGE);
  const toast = useToast();
  useEffect(() => {
    if (openNew) window.history.replaceState(null, "", "/quan-tri/qr");
  }, [openNew]);
  const nameOf = (l: Lot) => `${products.find((p) => p.slug === l.product)?.name ?? "Sản phẩm đã xoá"}, ${l.pack}`;
  const key = plain(q);
  const rows = list.filter((l) => !key || plain(`${l.code} ${nameOf(l)} ${l.area}`).includes(key));
  const alerts = list.filter((l) => l.scans > SCAN_WARN).length;
  return (
    <>
      <Head crumb="Mã truy xuất" title="Mã truy xuất theo lô" lead="Mỗi lô gạo một mã. In mã QR lên tem dán bao. Thông tin lô hiện trên trang kết quả truy xuất."
        actions={<button type="button" className="ad-btn green" onClick={() => (products.length ? setForm("new") : toast("Thêm sản phẩm trước khi tạo mã lô"))}><Ic n="plus" s={17} w={2.2} />Tạo mã lô</button>} />
      <div className="ad-qstats">
        <div><span>Lô đang lưu hành</span><b>{list.length}</b></div>
        <div><span>Tổng lượt quét</span><b>{list.reduce((n, l) => n + l.scans, 0).toLocaleString("vi-VN")}</b></div>
        <div><span className={alerts ? "warn" : undefined}>{alerts > 0 && <Ic n="warn" s={15} w={2} />}Mã quét trên {SCAN_WARN} lần</span><b className={alerts ? "warn" : undefined}>{alerts}</b></div>
      </div>
      {list.length > 8 && <div className="ad-tools"><label className="ad-search"><Ic n="search" s={17} w={2} /><span className="sr">Tìm lô</span><input type="search" value={q} placeholder="Tìm mã lô, sản phẩm, vùng trồng" onChange={(e) => setQ(e.target.value)} /></label></div>}
      <div className="ad-table ad-t-qr">
        <div className="ad-thead"><span>Mã lô</span><span>Sản phẩm</span><span>Vùng trồng</span><span>Thu hoạch</span><span>Đóng gói</span><span>Lượt quét</span><span className="r">Thao tác</span></div>
        {rows.slice(0, max).map((l) => {
          const al = l.scans > SCAN_WARN;
          return (
            <div key={l.code} className={`ad-row${l.code === fresh ? " new" : al ? " alert" : ""}`}>
              <span className="ad-code"><b><a href={`/truy-xuat/${l.code}`} target="_blank" title="Xem trang khách thấy khi quét mã">{l.code}</a></b>{l.code === fresh && <span className="ad-new">Mới</span>}</span>
              <span className="ad-kv"><Lbl>Sản phẩm</Lbl>{nameOf(l)}</span>
              <span className="ad-kv muted"><Lbl>Vùng trồng</Lbl>{l.area}</span>
              <span className="ad-kv num"><Lbl>Thu hoạch</Lbl>{dmy(l.harvest)}</span>
              <span className="ad-kv num"><Lbl>Đóng gói</Lbl>{dmy(l.packed)}</span>
              <span className={`ad-kv num ad-scans${al ? " warn" : ""}`}><Lbl>Lượt quét</Lbl><span>{l.scans}{al && <span title="Quét nhiều hơn bình thường" aria-label="Quét nhiều hơn bình thường"><Ic n="warn" s={15} w={2} /></span>}</span></span>
              <span className="ad-act wide">
                <button type="button" className="ad-tbtn ink" onClick={() => setLabel(l.code)}><Ic n="dl" s={16} w={2} />Tem QR</button>
                <button type="button" className="ad-tbtn" onClick={() => setForm(l)}>Sửa</button>
                <LotDelete lot={l} onDone={setList} />
              </span>
            </div>
          );
        })}
        {!rows.length && <p className="ad-empty">{list.length ? "Không có lô nào khớp." : "Chưa có lô nào. Bấm Tạo mã lô để cấp mã cho lô gạo đầu tiên."}</p>}
      </div>
      {rows.length > max && <button type="button" className="ad-btn ad-morebtn" onClick={() => setMax(max + PAGE)}>Xem thêm {Math.min(PAGE, rows.length - max)} lô</button>}
      {form && <LotDialog lot={form === "new" ? undefined : form} lots={list} products={products} today={today} onClose={() => setForm(null)} onSaved={(l, code) => { setList(l); setForm(null); if (code) { setFresh(code); setQ(""); setLabel(code); } }} />}
      {label && !form && <LabelDialog code={label} onClose={() => setLabel("")} />}
    </>
  );
}

function LotDelete({ lot, onDone }: { lot: Lot; onDone: (l: Lot[]) => void }) {
  const { busy, run, toast } = useSave();
  return <DelBtn ask="Tem đã in sẽ báo sai mã. Xoá?" label={`Xác nhận xoá ${lot.code}`} busy={busy} onYes={() => run(async () => { onDone((await api<{ list: Lot[] }>("DELETE", "lots", { code: lot.code })).list); toast(`Đã xoá ${lot.code}`); })} />;
}

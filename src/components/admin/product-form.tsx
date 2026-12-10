"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/components/admin/api";
import { focusErr, useFileDrop, useLeaveGuard, useSave } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { moveItem } from "@/components/admin/logic";
import Rte from "@/components/admin/rte";
import { Area, DelBtn, Err, Field, Head, Pick, Rows, SwRow, useFilePick, useUpload } from "@/components/admin/ui";
import { type Errs, FALLBACK_IMG, parseProduct, type ProductInput } from "@/components/admin/validate";
import { LINE_LIST, PACKS } from "@/lib/catalog";
import { BRAND } from "@/lib/site";
import type { LineId, Product } from "@/lib/types";

const LIST = "/quan-tri/san-pham";
const BLANK: ProductInput = {
  name: "", line: "cao-cap", short: "", lead: "", desc: "", packs: ["Túi 5kg", "Bao 10kg"], defaultPack: 0, taste: [4, 4, 2],
  specs: [["Vùng trồng", ""], ["Hạt gạo", ""], ["Bảo quản", ""], ["Hạn dùng", ""]], cook: [], images: [], docs: [], hidden: false, offMenu: false,
};

export default function ProductForm({ product }: { product?: Product }) {
  const start = useMemo<ProductInput>(() => {
    if (!product) return BLANK;
    const { slug: _slug, ...rest } = product;
    return rest;
  }, [product]);
  const [f, setF] = useState<ProductInput>(start);
  const [base, setBase] = useState(() => JSON.stringify(start));
  const [errs, setErrs] = useState<Errs>({});
  const [sel, setSel] = useState(0);
  const { busy, run, toast, router } = useSave();
  const dirty = JSON.stringify(f) !== base;
  useLeaveGuard(dirty);
  const [rteBusy, setRteBusy] = useState(false);
  const imgs = useUpload();
  const pdfs = useUpload();

  const set = (v: Partial<ProductInput>) => {
    setF((o) => ({ ...o, ...v }));
    setErrs((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in v))));
  };
  const setSeo = (v: Partial<NonNullable<ProductInput["seo"]>>) => setF((o) => ({ ...o, seo: { ...o.seo, ...v } }));

  // ---------- ảnh ----------
  const addImgs = (files: File[]) =>
    imgs.send(files, "image", (url) => setF((o) => ({ ...o, images: [...o.images, { src: url, alt: o.name.trim() || "Ảnh sản phẩm" }] })));
  const pickImg = useFilePick(addImgs, { multiple: true });
  const dropImg = useFileDrop(addImgs);
  const cur = f.images[Math.min(sel, f.images.length - 1)];
  const at = Math.min(sel, f.images.length - 1);
  const setImg = (v: object) => set({ images: f.images.map((im, i) => (i === at ? { ...im, ...v } : im)) });
  const moveImg = (to: number) => {
    set({ images: moveItem(f.images, at, to) });
    setSel(to);
  };
  const rmImg = (i: number) => {
    set({ images: f.images.filter((_, n) => n !== i) });
    setSel((s) => (i < s ? s - 1 : s));
  };

  // ---------- PDF ----------
  const pickPdf = useFilePick((files) => pdfs.send(files, "pdf", (url, file) => setF((o) => ({ ...o, docs: [...o.docs, { name: file.name, url }] }))), { pdf: true, multiple: true });

  const packs = [...PACKS, ...f.packs.filter((p) => !PACKS.includes(p))];
  const togglePack = (t: string) => {
    const main = f.packs[f.defaultPack];
    const next = packs.filter((p) => (p === t ? !f.packs.includes(p) : f.packs.includes(p)));
    set({ packs: next, defaultPack: Math.max(0, next.indexOf(main)) });
  };

  function save(draft: boolean) {
    const { value, errs: bad } = parseProduct(f, draft);
    setErrs(bad);
    if (Object.keys(bad).length) {
      focusErr(".ad-pf");
      return toast("Còn thông tin chưa điền");
    }
    void run(async () => {
      await api(product ? "PUT" : "POST", "products", { slug: product?.slug, item: value, draft });
      setBase(JSON.stringify(f));
      toast(`${product ? "Đã lưu" : draft ? "Đã lưu nháp" : value.hidden ? "Đã lưu, đang ẩn" : "Đã đăng"} ${value.name}`);
      router.replace(LIST);
    }, (fields) => {
      setErrs(fields);
      if (Object.keys(fields).length) focusErr(".ad-pf");
    });
  }
  const remove = () =>
    run(async () => {
      await api("DELETE", "products", { slug: product!.slug });
      setBase(JSON.stringify(f));
      toast(`Đã xoá ${product!.name}`);
      router.replace(LIST);
    });

  const wait = busy || imgs.busy || pdfs.busy || rteBusy;
  const name = f.name.trim();
  return (
    <>
      <Head
        crumb="Sản phẩm" back={LIST} title={product ? `Sửa ${product.name}` : "Thêm sản phẩm mới"}
        lead={product ? "Sửa thông tin rồi bấm Lưu thay đổi. Trang sản phẩm trên website đổi theo ngay." : "Điền thông tin, chọn ảnh và quy cách. Bấm Đăng sản phẩm khi sẵn sàng hiện trên website."}
        actions={product ? (
          <>
            <DelBtn ask="Xoá sản phẩm này?" label={`Xác nhận xoá ${product.name}`} busy={wait} onYes={remove} />
            <Link className="ad-btn" href={LIST}>Huỷ</Link>
            <button className="ad-btn green" type="submit" form="ad-pform" disabled={wait}>{busy ? "Đang lưu…" : "Lưu thay đổi"}</button>
          </>
        ) : (
          <>
            <button type="button" className="ad-btn" onClick={() => save(true)} disabled={wait}>Lưu nháp</button>
            <button className="ad-btn green" type="submit" form="ad-pform" disabled={wait}>{busy ? "Đang lưu…" : "Đăng sản phẩm"}</button>
          </>
        )}
      />
      <form className="ad-pf" id="ad-pform" noValidate onSubmit={(e) => { e.preventDefault(); if (!wait) save(false); }}>
        <div className="ad-pf-main">
          <section className="ad-pf-sec ad-grid2">
            <h2 className="ad-h2 span2">Thông tin chính</h2>
            <Field label="Tên sản phẩm" id="ad-f-name" value={f.name} maxLength={100} placeholder="Ví dụ: Gạo Nếp cái hoa vàng" err={errs.name} onChange={(e) => set({ name: e.target.value })} />
            <Pick label="Dòng sản phẩm" id="ad-f-line" value={f.line} options={LINE_LIST.map((l) => [l.id, l.group] as const)} err={errs.line} onChange={(e) => set({ line: e.target.value as LineId })} />
            <Field label="Mô tả ngắn (hiện trên thẻ sản phẩm)" id="ad-f-short" span value={f.short} maxLength={200} placeholder="Một câu, khoảng 15 đến 20 chữ" err={errs.short} onChange={(e) => set({ short: e.target.value })} />
            <Area label="Đoạn mở đầu trang sản phẩm" id="ad-f-lead" span value={f.lead} maxLength={600} placeholder="Hai câu, hiện ngay dưới tên gạo ở trang chi tiết" onChange={(e) => set({ lead: e.target.value })} />
            <Rte id="ad-f-desc" label="Mô tả chi tiết" value={f.desc} max={20000} alt={f.name} placeholder="Vùng trồng, cách canh tác, đặc điểm hạt gạo, cách nấu ngon…" onChange={(desc) => set({ desc })} onBusy={setRteBusy} />
            <Rows label="Thông số (hiện thành bảng ở trang chi tiết)" add="Thêm thông số" rows={f.specs} max={16} cols={[{ ph: "Vùng trồng", label: "Tên thông số" }, { ph: "Đại điền Đông Hưng", label: "Nội dung" }]} onChange={(r) => set({ specs: r as [string, string][] })} hint="Dòng để trống nội dung sẽ không hiện." />
            <Rows label="Cách nấu ngon, từng bước" add="Thêm bước" rows={f.cook.map((c) => [c])} cols={[{ ph: "Vo gạo nhẹ tay 1 đến 2 lần", label: "Bước nấu" }]} onChange={(r) => set({ cook: r.map(([c]) => c) })} />
          </section>
          <section className="ad-pf-sec">
            <h2 className="ad-h2">Ảnh sản phẩm</h2>
            <div className="ad-imgs">
              {f.images.map((im, i) => (
                <span className={`ad-img${i === at ? " sel" : ""}`} key={im.src + i}>
                  <button type="button" className="ad-img-pick" aria-pressed={i === at} aria-label={`Chọn ảnh ${i + 1}: ${im.alt}`} onClick={() => setSel(i)}><img src={im.src} alt="" /></button>
                  {i === 0 && <span className="ad-img-tag">Ảnh chính</span>}
                  <button type="button" className="ad-img-x" aria-label={`Gỡ ảnh ${i + 1}: ${im.alt}`} onClick={() => rmImg(i)}><Ic n="close" s={14} w={2.4} /></button>
                </span>
              ))}
              {f.images.length < 12 && (
                <button type="button" className={`ad-img-add ad-drop${dropImg.over}`} {...dropImg.drop} onClick={pickImg.open} disabled={imgs.busy}><Ic n="upload" s={20} w={2} />{imgs.busy ? "Đang tải ảnh…" : "Kéo thả ảnh hoặc bấm để chọn"}</button>
              )}
            </div>
            {pickImg.input}
            {cur && (
              <div className="ad-img-edit ad-grid2">
                <Field label={`Mô tả ảnh ${at + 1} (cho người khiếm thị và Google)`} value={cur.alt} maxLength={200} placeholder="Hạt gạo ST25 trong thìa gỗ" onChange={(e) => setImg({ alt: e.target.value })} />
                <Field label="Chú thích ngắn dưới ảnh" value={cur.label ?? ""} maxLength={80} placeholder="Cận cảnh hạt gạo" onChange={(e) => setImg({ label: e.target.value })} />
                {f.images.length > 1 && (
                  <div className="ad-img-move span2">
                    <button type="button" className="ad-tbtn" disabled={at === 0} onClick={() => moveImg(0)}>Đặt làm ảnh chính</button>
                    <button type="button" className="ad-tbtn ink" disabled={at === 0} onClick={() => moveImg(at - 1)}><Ic n="left" s={15} w={2.2} />Đưa lên trước</button>
                    <button type="button" className="ad-tbtn ink" disabled={at === f.images.length - 1} onClick={() => moveImg(at + 1)}>Đưa ra sau<Ic n="right" s={15} w={2.2} /></button>
                  </div>
                )}
              </div>
            )}
            <span className="ad-hint">Ảnh đầu tiên là ảnh chính trên thẻ sản phẩm. Nên dùng ảnh chụp thật, 1200×1200. Ảnh bao bì đặt sau.{f.images.length ? "" : ` Chưa có ảnh thì web dùng tạm ảnh “${FALLBACK_IMG.label}”.`}</span>
          </section>
          <section className="ad-pf-sec">
            <h2 className="ad-h2">Hồ sơ chứng nhận</h2>
            <div className="ad-pdfs">
              {f.docs.map((d, i) => (
                <div className="ad-pdf" key={d.url}>
                  <span className="ad-pdf-i"><Ic n="file" s={19} w={2} /></span>
                  <span><input className="ad-input ad-pdf-name" value={d.name} maxLength={120} aria-label={`Tên hồ sơ ${i + 1}`} onChange={(e) => set({ docs: f.docs.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)) })} /></span>
                  <a className="ad-tbtn" href={d.url} target="_blank">Xem</a>
                  <button type="button" className="ad-tbtn muted" aria-label={`Gỡ ${d.name}`} onClick={() => set({ docs: f.docs.filter((_, n) => n !== i) })}>Gỡ</button>
                </div>
              ))}
              {!f.docs.length && <p className="ad-hint" style={{ padding: "14px 0" }}>Chưa có file nào.</p>}
            </div>
            <button type="button" className="ad-btn" style={{ marginTop: 14 }} onClick={pickPdf.open} disabled={pdfs.busy}><Ic n="plus" s={16} w={2.2} />{pdfs.busy ? "Đang tải…" : "Thêm file PDF"}</button>
            {pickPdf.input}
          </section>
          <section className="ad-pf-sec ad-col">
            <h2 className="ad-h2">SEO</h2>
            <Field label="Tiêu đề trên Google" id="ad-f-seot" value={f.seo?.title ?? ""} maxLength={120} placeholder={`${name || "Gạo"} | ${BRAND}`} hint="Để trống thì web tự dùng tên sản phẩm." onChange={(e) => setSeo({ title: e.target.value })} />
            <Area label="Mô tả trên Google" id="ad-f-seod" value={f.seo?.description ?? ""} maxLength={300} placeholder={f.short} onChange={(e) => setSeo({ description: e.target.value })} hint={<>Khoảng 150 ký tự, hiện dưới tiêu đề trong kết quả tìm kiếm. {(f.seo?.description ?? "").length}/150</>} />
          </section>
        </div>
        <aside className="ad-pf-side" aria-label="Cài đặt sản phẩm">
          <section>
            <h2 className="ad-h3">Hiển thị</h2>
            <SwRow title="Hiện trên website" note="Tắt để lưu trước, đăng sau" on={!f.hidden} onClick={() => set({ hidden: !f.hidden })} />
            <SwRow title="Hiện trên menu chính" note="Thanh menu sản phẩm đầu trang" on={!f.offMenu} onClick={() => set({ offMenu: !f.offMenu })} />
          </section>
          <section>
            <h2 className="ad-h3">Quy cách đóng gói</h2>
            <div className="ad-packs">{packs.map((t) => <button key={t} type="button" className="ad-pack" aria-pressed={f.packs.includes(t)} onClick={() => togglePack(t)}>{t}</button>)}</div>
            <Err>{errs.packs}</Err>
            {f.packs.length > 1 && <div className="ad-packdef"><Pick label="Chọn sẵn ở trang chi tiết" value={String(f.defaultPack)} options={f.packs.map((p, i) => [String(i), p] as const)} onChange={(e) => set({ defaultPack: Number(e.target.value) })} /></div>}
          </section>
          <section>
            <h2 className="ad-h3">Đặc điểm khi nấu</h2>
            {["Dẻo", "Thơm", "Nở"].map((t, ti) => (
              <div className="ad-taste" key={t}>
                <b>{t}</b>
                <span role="radiogroup" aria-label={t}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={n === f.taste[ti]} aria-label={`${t} mức ${n}`} onClick={() => set({ taste: f.taste.map((x, i) => (i === ti ? n : x)) as [number, number, number] })}>
                      <span className={n <= f.taste[ti] ? "on" : ""} />
                    </button>
                  ))}
                </span>
              </div>
            ))}
            <span className="ad-hint" style={{ display: "block", marginTop: 6 }}>Hiện dưới dạng thang 5 mức ở trang chi tiết sản phẩm.</span>
          </section>
        </aside>
      </form>
    </>
  );
}

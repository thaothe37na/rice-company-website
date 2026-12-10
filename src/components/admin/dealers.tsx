"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/admin/api";
import { focusErr, useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { Ask, Dialog, Field, Head, Lbl, Pick, Sw, SwRow } from "@/components/admin/ui";
import { type DealerInput, type Errs, parseDealer } from "@/components/admin/validate";
import { DEALER_TYPES, digits, plain, PROVINCES } from "@/lib/catalog";
import type { Dealer, DealerType } from "@/lib/types";

const BLANK: DealerInput = { name: "", type: "Đại lý", prov: PROVINCES[0], addr: "", phone: "", hours: "7:00 đến 19:00", maps: "", hidden: false };

function DealerDialog({ dealer, provs, onClose, onSaved }: { dealer?: Dealer; provs: string[]; onClose: () => void; onSaved: (list: Dealer[]) => void }) {
  const [f, setF] = useState<DealerInput>(dealer ?? BLANK);
  const [errs, setErrs] = useState<Errs>({});
  const { busy, run, toast } = useSave();
  const set = (v: Partial<DealerInput>) => {
    setF((o) => ({ ...o, ...v }));
    setErrs((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in v))));
  };
  const fail = (bad: Errs) => {
    setErrs(bad);
    if (Object.keys(bad).length) focusErr(".ad-dlg");
  };
  function save() {
    const { value, errs: bad } = parseDealer(f);
    if (Object.keys(bad).length) return fail(bad);
    void run(async () => {
      const { list } = await api<{ list: Dealer[] }>(dealer ? "PUT" : "POST", "dealers", { id: dealer?.id, item: value });
      toast(`${dealer ? "Đã lưu" : "Đã thêm"} ${value.name}`);
      onSaved(list);
    }, fail);
  }
  return (
    <Dialog
      title={dealer ? "Sửa đại lý" : "Thêm đại lý"} sub={dealer ? "Thay đổi hiện ngay trên trang Hệ thống đại lý." : "Đại lý mới sẽ hiện trên trang Hệ thống đại lý."}
      save="Lưu đại lý" busy={busy} dirty={JSON.stringify(f) !== JSON.stringify(dealer ?? BLANK)} onClose={onClose} onSubmit={save}
    >
      <Field label="Tên đại lý" span value={f.name} maxLength={120} placeholder="Ví dụ: Đại lý gạo Phúc Lộc" err={errs.name} onChange={(e) => set({ name: e.target.value })} />
      <Pick label="Loại" value={f.type} options={DEALER_TYPES} onChange={(e) => set({ type: e.target.value as DealerType })} />
      <Pick label="Tỉnh, thành" value={f.prov} options={provs} err={errs.prov} onChange={(e) => set({ prov: e.target.value })} />
      <Field label="Địa chỉ" span value={f.addr} maxLength={200} placeholder="Số nhà, đường, phường hoặc xã" err={errs.addr} onChange={(e) => set({ addr: e.target.value })} />
      <Field label="Số điện thoại" inputMode="tel" value={f.phone} maxLength={30} placeholder="09xx xxxx xxx" err={errs.phone} onChange={(e) => set({ phone: e.target.value })} />
      <Field label="Giờ mở cửa" value={f.hours} maxLength={60} placeholder="7:00 đến 19:00" onChange={(e) => set({ hours: e.target.value })} />
      <Field label="Link Google Maps hoặc toạ độ" span value={f.maps} maxLength={500} placeholder="Dán link chia sẻ từ Google Maps" err={errs.maps} hint="Dùng cho nút Chỉ đường. Để trống thì web tìm theo tên và địa chỉ." onChange={(e) => set({ maps: e.target.value })} />
      <SwRow boxed title="Hiển thị trên website" note="Tắt nếu muốn lưu trước, đăng sau." on={!f.hidden} onClick={() => set({ hidden: !f.hidden })} />
    </Dialog>
  );
}

export default function Dealers({ initial, openNew }: { initial: Dealer[]; openNew: boolean }) {
  const [list, setList] = useSynced(initial);
  const [q, setQ] = useState("");
  const [prov, setProv] = useState("");
  const [form, setForm] = useState<Dealer | "new" | null>(openNew ? "new" : null);
  const [asking, setAsking] = useState<string | null>(null);
  const { busy, run, toast } = useSave();
  useEffect(() => {
    if (openNew) window.history.replaceState(null, "", "/quan-tri/dai-ly"); // tải lại trang không mở hộp thêm lần nữa
  }, [openNew]);

  const provs = [...new Set([...PROVINCES, ...list.map((d) => d.prov)])];
  const key = plain(q);
  const num = digits(q);
  const rows = list.filter((d) => (!prov || d.prov === prov) && (!key || plain([d.name, d.addr, d.phone, d.prov].join(" ")).includes(key) || (num.length > 2 && digits(d.phone).includes(num))));

  const toggle = (d: Dealer) => {
    if (busy) return;
    const was = list;
    setList(list.map((x) => (x.id === d.id ? { ...x, hidden: !d.hidden } : x)));
    void run(async () => {
      await api("PATCH", "dealers", { id: d.id, hidden: !d.hidden });
      toast(`${d.name} ${d.hidden ? "đang hiện" : "đã ẩn"} trên trang Đại lý`);
    }, () => setList(was));
  };
  const remove = (d: Dealer) =>
    run(async () => {
      setList((await api<{ list: Dealer[] }>("DELETE", "dealers", { id: d.id })).list);
      setAsking(null);
      toast(`Đã xoá ${d.name}`);
    });

  return (
    <>
      <Head
        crumb="Đại lý" title="Đại lý" lead="Danh sách hiện trên trang Hệ thống đại lý. Tắt công tắc để tạm ẩn một đại lý mà không cần xoá."
        actions={<button type="button" className="ad-btn green" onClick={() => setForm("new")}><Ic n="plus" s={17} w={2.2} />Thêm đại lý</button>}
      />
      <div className="ad-tools">
        <label className="ad-search"><Ic n="search" s={17} w={2} /><span className="sr">Tìm đại lý</span><input type="search" value={q} placeholder="Tìm tên, địa chỉ, số điện thoại" onChange={(e) => setQ(e.target.value)} /></label>
        <label className="ad-selpill"><span className="sr">Lọc theo tỉnh</span>
          <select value={prov} onChange={(e) => setProv(e.target.value)}><option value="">Tất cả tỉnh</option>{provs.map((p) => <option key={p}>{p}</option>)}</select>
          <Ic n="chevDown" s={16} w={2} />
        </label>
        <span className="ad-tools-n"><b>{list.filter((d) => !d.hidden).length} / {list.length}</b> đại lý đang hiện</span>
      </div>
      <div className="ad-table ad-t-dealer">
        <div className="ad-thead"><span>Tên đại lý</span><span>Tỉnh</span><span>Số điện thoại</span><span>Địa chỉ</span><span>Hiển thị</span><span className="r">Thao tác</span></div>
        {rows.map((d) => {
          const ask = asking === d.id;
          return (
            <div key={d.id} className={`ad-row${d.hidden ? " off" : ""}${ask ? " asking" : ""}`}>
              <span className="ad-name"><b>{d.name}</b><span>{d.type} · {d.hours}</span></span>
              <span className="ad-kv"><Lbl>Tỉnh</Lbl>{d.prov}</span>
              <span className="ad-kv num nowrap"><Lbl>Số điện thoại</Lbl>{d.phone}</span>
              <span className="ad-kv muted"><Lbl>Địa chỉ</Lbl>{d.addr}</span>
              <span className="ad-kv"><Lbl>Hiển thị</Lbl><Sw on={!d.hidden} label={`Bật tắt hiển thị ${d.name}`} onClick={() => toggle(d)} /></span>
              <span className="ad-act">
                {ask ? <Ask text="Xoá đại lý này?" label={`Xác nhận xoá ${d.name}`} busy={busy} onYes={() => remove(d)} onNo={() => setAsking(null)} /> : (
                  <>
                    <button type="button" className="ad-tbtn" onClick={() => setForm(d)}>Sửa</button>
                    <button type="button" className="ad-tbtn red" onClick={() => setAsking(d.id)}>Xoá</button>
                  </>
                )}
              </span>
            </div>
          );
        })}
        {!rows.length && <p className="ad-empty">{list.length ? "Không có đại lý nào khớp. Thử bỏ bớt bộ lọc." : "Chưa có đại lý nào. Bấm Thêm đại lý để nhập đại lý đầu tiên."}</p>}
      </div>
      {form && <DealerDialog dealer={form === "new" ? undefined : form} provs={provs} onClose={() => setForm(null)} onSaved={(l) => { setList(l); setForm(null); }} />}
    </>
  );
}

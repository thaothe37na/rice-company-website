"use client";

import { useRef } from "react";
import Link from "next/link";
import Icon from "@/components/ui/icon";

const STORY = [
  ["01", "Chọn giống", "Giống hợp đất phù sa Bắc Bộ: ST25, Đài thơm, Khang Dân, VN10.", "/img/lua-xanh.jpg", "Lúa xanh đang làm đòng"],
  ["02", "Gieo cấy ở đại điền", "Ruộng liên kết tại Thái Bình, Hưng Yên được hướng dẫn quy trình và theo dõi từng vụ.", "/img/hero-cay-lua.jpg", "Nông dân cấy lúa"],
  ["03", "Gặt và sấy", "Gặt đúng độ chín, sấy về độ ẩm chuẩn ngay khi lúa về kho.", "/img/thung-thoc.jpg", "Thóc mới gặt"],
  ["04", "Xay xát, đánh bóng", "Tách màu, xay xát và đánh bóng tại nhà máy Đông Hưng, ngay giữa đồng.", "/img/nha-may-xay-xat.webp", "Dây chuyền xay xát"],
  ["05", "Đóng bao, gắn mã QR", "Mỗi bao một mã lô. Phiếu kiểm nghiệm của lô đưa lên trang truy xuất.", "/img/sp-dai-thom.webp", "Bao gạo trong kho"],
];

export default function Story({ sample }: { sample?: string }) {
  const rail = useRef<HTMLOListElement>(null);
  const move = (d: number) => {
    const w = rail.current?.querySelector(".hb-step")?.getBoundingClientRect().width ?? 290;
    rail.current?.scrollBy({ left: (w + 20) * d, behavior: "smooth" });
  };
  return (
    <section className="hb-story" aria-labelledby="hb-story-h">
      <div className="wrap hb-head"><div><span className="eyebrow" style={{ color: "var(--green)" }}>Vị đậm đà của phù sa Bắc Bộ</span><h2 className="h2" id="hb-story-h">Từ ruộng Thái Bình tới bao gạo nhà bạn</h2></div>
        <div className="hb-story-r"><p className="lead">Người miền Bắc quen hạt cơm dẻo, chắc, có hậu ngọt. Lam Sơn làm trọn các khâu sau thu hoạch ngay tại Đông Hưng, nên biết rõ từng lô gạo đi qua những đâu.</p>
          <span className="hb-arrows"><button className="icon-btn" type="button" aria-label="Chặng trước" onClick={() => move(-1)}><Icon name="chevLeft" size={18} /></button><button className="icon-btn" type="button" aria-label="Chặng sau" onClick={() => move(1)}><Icon name="chevRight" size={18} /></button></span></div></div>
      <ol className="hb-rail" ref={rail} tabIndex={0} aria-label="Năm chặng của hạt gạo">
        {STORY.map(([n, t, d, img, alt]) => <li className="hb-step" key={n}><div className="ph"><img src={img} alt={alt} loading="lazy" /><span className="n">{n}</span></div><b>{t}</b><span>{d}</span></li>)}
        <li className="hb-step hb-step-end"><b>Hành trình của từng bao gạo được ghi lại</b><span>Quét mã trên bao để xem đúng lô của bạn đã qua năm chặng này thế nào.</span><Link className="btn btn-green" href={sample ? `/truy-xuat/${sample}` : "/truy-xuat"}>{sample ? "Xem một lô mẫu" : "Tra mã truy xuất"}</Link></li>
      </ol>
    </section>
  );
}

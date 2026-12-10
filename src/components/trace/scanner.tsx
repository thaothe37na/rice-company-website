"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import { Crumb } from "@/components/products/bits";
import { useToast } from "@/components/shell/toast";
import { TIcon } from "@/components/trace/bits";
import CodeForm from "@/components/trace/code-form";
import Icon from "@/components/ui/icon";
import { codeFromScan } from "@/lib/catalog";

type Cam = "starting" | "live" | "off";
const WHY: Record<string, string> = {
  NotAllowedError: "Trình duyệt chưa được phép dùng camera. Cho phép camera trong cài đặt trình duyệt rồi bấm Bật camera.",
  NotFoundError: "Máy này không có camera. Bạn nhập mã lô hoặc chọn ảnh chụp tem.",
  NotReadableError: "Camera đang được ứng dụng khác dùng. Đóng ứng dụng đó rồi bấm Bật camera.",
};
/** Ảnh gốc của camera lớn, thu nhỏ lại cho nhanh mà vẫn đọc được tem. */
const SCAN_MAX = 720;

function readQr(src: CanvasImageSource, w: number, h: number, canvas: HTMLCanvasElement, max: number): string {
  const k = Math.min(1, max / Math.max(w, h));
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  if (!canvas.width || !canvas.height) return "";
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)?.data ?? "";
}

/** Quét tem QR bằng camera thật; không có camera thì nhập mã hoặc chọn ảnh. */
export default function Scanner({ example }: { example: string }) {
  const router = useRouter();
  const toast = useToast();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream>(null);
  const run = useRef(0);
  const [cam, setCam] = useState<Cam>("starting");
  const [why, setWhy] = useState("");
  const [wrong, setWrong] = useState(false);
  const [code, setCode] = useState("");
  const [form, setForm] = useState(false);
  const [torch, setTorch] = useState(false);

  const stop = useCallback(() => {
    run.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setTorch(false);
  }, []);

  const found = useCallback((c: string) => {
    stop();
    navigator.vibrate?.(80);
    setCode(c);
  }, [stop]);

  const start = useCallback(async () => {
    stop();
    const id = run.current;
    setCode("");
    setWrong(false);
    setWhy("");
    setCam("starting");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCam("off");
      return setWhy("Trình duyệt này không mở được camera. Bạn nhập mã lô hoặc chọn ảnh chụp tem.");
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (id !== run.current || !video.current) return s.getTracks().forEach((t) => t.stop());
      stream.current = s;
      const v = video.current;
      v.srcObject = s;
      await v.play().catch(() => {});
      setCam("live");
      const canvas = document.createElement("canvas");
      const tick = () => {
        if (id !== run.current) return;
        const text = v.readyState >= 2 ? readQr(v, v.videoWidth, v.videoHeight, canvas, SCAN_MAX) : "";
        const c = codeFromScan(text);
        if (c) return found(c);
        if (text) setWrong(true);
        setTimeout(tick, 160);
      };
      tick();
    } catch (e) {
      if (id !== run.current) return;
      setCam("off");
      setWhy(WHY[(e as DOMException).name] ?? "Không mở được camera. Bạn nhập mã lô hoặc chọn ảnh chụp tem.");
    }
  }, [found, stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  // đọc được mã thì tự mở hồ sơ sau một nhịp ngắn để khách kịp thấy
  useEffect(() => {
    if (!code) return;
    const t = setTimeout(() => router.push(`/truy-xuat/${code}`), 1400);
    return () => clearTimeout(t);
  }, [code, router]);

  const toggleTorch = () => {
    const track = stream.current?.getVideoTracks()[0];
    const caps = (track?.getCapabilities?.() ?? {}) as { torch?: boolean };
    if (!track || !caps.torch) return toast("Camera này không có đèn pin");
    const next = !torch;
    track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] }).then(() => setTorch(next)).catch(() => {});
  };

  const pick = async (file?: File) => {
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      // ảnh chụp có thể có tem rất nhỏ: thử cỡ vừa trước, rồi cỡ lớn
      const c = [1000, 2000].map((max) => codeFromScan(readQr(img, img.width, img.height, canvas, max))).find(Boolean);
      if (c) found(c);
      else toast("Không thấy mã Lam Sơn trong ảnh. Chụp gần và rõ tem hơn nhé.");
    } catch {
      toast("Không mở được ảnh này");
    }
  };

  const hint = code ? "Đã đọc được tem truy xuất" : wrong ? "Đây không phải tem của Lam Sơn. Thử tem màu vàng ở mặt sau bao." : cam === "live" ? "Giữ yên tay, camera sẽ tự nhận mã" : cam === "starting" ? "Đang mở camera…" : "";
  return (
    <section className={`tx-scan${cam === "live" && !code ? " live" : ""}${code ? " found" : ""}${cam === "off" ? " paused" : ""}`}>
      <div className="tx-cam">
        <video ref={video} className="tx-cam-video" muted playsInline hidden={cam !== "live" || !!code} />
        {(cam !== "live" || code) && <img className="tx-cam-bg" src="/img/hat-gao.jpg" alt="" />}
        <span className="tx-cam-shade" aria-hidden="true" />
        <div className="tx-cam-top">
          <Link className="tx-cam-btn" href="/truy-xuat" aria-label="Đóng"><Icon name="close" size={18} /></Link>
          <b>Quét mã truy xuất</b>
          <button className="tx-cam-btn" type="button" aria-label="Bật đèn pin" aria-pressed={torch} onClick={toggleTorch}><TIcon name="torch" size={18} /></button>
        </div>
        <div className="tx-vf">
          <span className="cn tl" /><span className="cn tr" /><span className="cn bl" /><span className="cn br" />
          {cam === "live" && !code && <span className="tx-vf-line" aria-hidden="true" />}
          <span className="tx-vf-ok" aria-hidden="true"><Icon name="check" size={30} sw={3} /></span>
        </div>
        <span className="tx-cam-hint" role="status">{hint}</span>
        {cam === "off" && !code && <button className="tx-cam-live" type="button" onClick={start}><Icon name="camera" size={16} /><span>Bật camera</span></button>}
      </div>
      <div className="tx-sheet">
        <span className="tx-handle" aria-hidden="true" />
        <Crumb className="tx-bc d-flex" items={[["Trang chủ", "/"], ["Truy xuất", "/truy-xuat"], ["Quét mã"]]} />
        {code ? (
          <>
            <span className="tx-st-e ok"><span className="dot" />Đã nhận mã</span>
            <h1 className="tx-sheet-h">Đã nhận mã {code}</h1>
            <span className="tx-sheet-p">Đang mở hồ sơ của lô gạo.</span>
            <Link className="btn btn-yellow btn-block tx-open" href={`/truy-xuat/${code}`}><span>Mở hồ sơ lô gạo</span></Link>
            <button className="tx-alt-b on" type="button" onClick={start}>Quét mã khác</button>
          </>
        ) : (
          <>
            <span className="tx-st-e wait"><span className="dot" />{cam === "off" ? "Chưa có camera" : "Đang tìm mã"}</span>
            <h1 className="tx-sheet-h">{cam === "off" ? "Nhập mã lô trên bao gạo" : "Đưa mã QR vào trong khung"}</h1>
            <span className="tx-sheet-p">{why || "Giữ điện thoại cách bao gạo khoảng 15 cm"}</span>
            <label className="btn btn-soft btn-block tx-sim"><span style={{ color: "var(--green)" }}><Icon name="qr" size={18} sw={2.2} /></span>Chọn ảnh chụp tem
              <input className="sr" type="file" accept="image/*" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} /></label>
            <button className="tx-alt-b" type="button" data-manual aria-expanded={form || cam === "off"} onClick={() => setForm((v) => !v)}>Nhập mã thay thế</button>
            <div className={`tx-manual${form || cam === "off" ? " on" : ""}`}><span className="tx-manual-l">Nhập mã thay thế</span><div className="tx-manual-in"><CodeForm example={example} className="tx-form tx-form-s" /></div></div>
            <ul className="tx-tips d-only-b">
              {["Tem vàng ở mặt sau bao, góc dưới bên phải", "Không cần cài ứng dụng, camera hay Zalo đều quét được", "Mã lô in ngay dưới QR, dạng LS-năm-số lô"].map((t) => <li key={t}><Icon name="check" size={15} sw={2.6} />{t}</li>)}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

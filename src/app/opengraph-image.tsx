import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Lam Sơn Thái Bình — Gạo từ đại điền, truy xuất từng bao";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  let logoSrc = "";
  try {
    const buf = readFileSync(path.join(process.cwd(), "public", "logo.png"));
    logoSrc = `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    logoSrc = "";
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FAF6EE",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} width={96} height={94} alt="" />
          ) : null}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 700, color: "#1E5138", letterSpacing: -0.5 }}>
              LAM SON THAI BINH
            </span>
            <span style={{ fontSize: 18, color: "#6B6355", letterSpacing: 3 }}>
              RICE MILLING · SINCE 1996 · LATEXCO
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 66, fontWeight: 700, color: "#1A1A17", lineHeight: 1.1 }}>
            Rice from Vietnam,
          </span>
          <span style={{ fontSize: 66, fontWeight: 700, color: "#1E5138", lineHeight: 1.1 }}>
            traceable to every bag.
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <span
            style={{
              background: "#1E5138",
              color: "#FFFFFF",
              fontSize: 22,
              padding: "12px 28px",
              borderRadius: 999,
            }}
          >
            Gạo sạch · Truy xuất QR · Chuyển đổi hữu cơ
          </span>
          <span style={{ fontSize: 22, color: "#C08F2E", fontWeight: 700 }}>
            0227 355 2666
          </span>
        </div>
      </div>
    ),
    size,
  );
}

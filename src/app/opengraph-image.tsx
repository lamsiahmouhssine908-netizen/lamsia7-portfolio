import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "LAMSIA7 — Mouhssine Lamsiah | Art Direction, Cinema & Code";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#111216",
          backgroundImage:
            "radial-gradient(circle at 84% 22%, rgba(217, 38, 38, 0.32) 0%, rgba(17, 18, 22, 0) 58%)",
          color: "#F8F7F3",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(248, 247, 243, 0.14)",
            paddingBottom: "22px",
            fontSize: "18px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                backgroundColor: "#D92626",
              }}
            />
            <span>MOUHSSINE LAMSIAH</span>
          </div>
          <span style={{ color: "#A8A39B" }}>EDITION 2026 · CASABLANCA</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "148px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.88,
            }}
          >
            <span>LAMSIA</span>
            <span style={{ color: "#D92626" }}>7</span>
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#EAE5DC",
              letterSpacing: "0.04em",
            }}
          >
            Art Direction · 35mm Cinema · Brand Strategy · Interactive Systems
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(248, 247, 243, 0.14)",
            paddingTop: "22px",
            fontSize: "16px",
            letterSpacing: "0.18em",
            color: "#A8A39B",
            textTransform: "uppercase",
          }}
        >
          <span>AÏN SAÏSS · VALENCIA · INWI · SAGA · FSBM</span>
          <span style={{ color: "#D92626", fontWeight: 700 }}>
            L7 PORTFOLIO
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}

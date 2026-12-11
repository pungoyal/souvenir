import { ImageResponse } from "next/og";

export const alt = "Souvenir — The private app for the trip that actually happens.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static system-font OG image for WhatsApp and social previews of the root landing page.
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#07090e",
        padding: 44,
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#10141e",
          border: "2px solid rgba(255, 255, 255, 0.14)",
          borderRadius: 28,
          color: "#f3f5f9",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 700,
              color: "#fbbf24",
              letterSpacing: 3,
            }}
          >
            SOUVENIR · END-TO-END SEALED
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 700,
              color: "#10b981",
              border: "2px solid rgba(16, 185, 129, 0.45)",
              borderRadius: 999,
              padding: "6px 18px",
            }}
          >
            SOUVENIR.VAARI.DEV
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>
            The private app for the trip that actually happens.
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#a7b1c4", lineHeight: 1.38 }}>
            Play-money stamp predictions, multi-currency split bills, and a two-way street
            interpreter — sealed on your phones.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px dashed #232b3d",
            paddingTop: 22,
            fontSize: 20,
            color: "#a7b1c4",
          }}
        >
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ color: "#93c5fd", fontWeight: 700 }}>Call it</span>
            <span>·</span>
            <span style={{ color: "#10b981", fontWeight: 700 }}>Split it</span>
            <span>·</span>
            <span style={{ color: "#fdba74", fontWeight: 700 }}>Say it</span>
          </div>
          <div style={{ display: "flex", color: "#fbbf24", fontWeight: 700 }}>
            STAMPS ARE NEVER MONEY · 21 DESTINATIONS
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}

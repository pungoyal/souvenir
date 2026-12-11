import { ImageResponse } from "next/og";
import { cardOf } from "@/lib/data";
import { piesText } from "@/lib/pies";

export const alt = "A prediction from a friend trip on Souvenir";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// System fonts only: a chat gives the card little time to render.
export default async function Image({ params }: { params: Promise<{ marketId: string }> }) {
  const { marketId } = await params;
  const card = await cardOf(marketId);
  const question = card?.question ?? "Souvenir";
  const settled = card && (card.verdict === "yes" || card.verdict === "no");
  const verdict = !card ? "" : card.verdict === "refunded" ? "VOIDED" : card.verdict.toUpperCase();
  const stampColor =
    card?.verdict === "yes" ? "#3b82f6" : card?.verdict === "no" ? "#f97316" : "#fbbf24";
  const stampText =
    card?.verdict === "yes" ? "#93c5fd" : card?.verdict === "no" ? "#fdba74" : "#fbbf24";
  const names = (list: { name: string; profitC: number }[]) =>
    list
      .slice(0, 4)
      .map((x) => `${x.name} ${piesText(x.profitC, { sign: true })}`)
      .join("   ");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#07090e",
        padding: 36,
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
          <div style={{ display: "flex", fontSize: 24, color: "#fbbf24", letterSpacing: 3 }}>
            {card ? card.tripName.toUpperCase() : "SOUVENIR"}
          </div>
          {verdict && (
            <div
              style={{
                display: "flex",
                border: `3px solid ${stampColor}`,
                borderRadius: 10,
                padding: "8px 20px",
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: 3,
                color: stampText,
              }}
            >
              {settled ? `RESOLVED ${verdict}` : verdict}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: question.length > 80 ? 52 : 64,
            fontWeight: 700,
            lineHeight: 1.12,
          }}
        >
          {question}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            borderTop: "2px dashed #232b3d",
            paddingTop: 24,
          }}
        >
          {card && settled && card.winners.length > 0 && (
            <div style={{ display: "flex", fontSize: 26, color: "#10b981", fontWeight: 700 }}>
              CALLED IT · {names(card.winners)}
            </div>
          )}
          {card && settled && card.losers.length > 0 && (
            <div style={{ display: "flex", fontSize: 24, color: "#fdba74" }}>
              MISSED IT · {names(card.losers)}
            </div>
          )}
          <div style={{ display: "flex", fontSize: 20, color: "#96a0b5", marginTop: 4 }}>
            SOUVENIR · THE APP FOR THE TRIP THAT ACTUALLY HAPPENS · STAMPS ARE NEVER MONEY
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}

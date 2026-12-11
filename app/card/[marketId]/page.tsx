import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { Pies } from "@/components/pies";
import { Postmark } from "@/components/postmark";
import { cardOf } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { fmtPies } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { currentMember } from "@/lib/session";
import { DESTINATIONS } from "@/lib/talk";

// Reachable by URL alone, on purpose (AGENTS.md): only what a member's phone put in `cards`.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ marketId: string }>;
}): Promise<Metadata> {
  const { marketId } = await params;
  const card = await cardOf(marketId);
  if (!card) return { title: "Souvenir" };
  const verdict = card.verdict === "refunded" ? "Voided" : card.verdict.toUpperCase();
  return {
    title: card.question,
    description: `${verdict} · ${card.tripName} · Souvenir`,
    openGraph: { title: card.question, description: `${verdict} on ${card.tripName}` },
  };
}

export default async function CardPage({ params }: { params: Promise<{ marketId: string }> }) {
  const { marketId } = await params;
  const [card, me] = await Promise.all([cardOf(marketId), currentMember()]);
  if (!card) notFound();
  const there = DESTINATIONS[card.trip.destination];
  const settled = card.verdict === "yes" || card.verdict === "no";
  const poolC = [...card.winners, ...card.losers].reduce((s, l) => s + Math.abs(l.profitC), 0);
  const year = String(card.at.getFullYear());

  return (
    <div className="mx-auto max-w-md py-2">
      {/* Collectible Night-Market Boarding-Pass Verdict Card */}
      <article className="relative overflow-hidden rounded-[18px] border border-night-sun/40 bg-night-card text-night-ink shadow-xl">
        <div className="p-5 pb-6">
          <div className="flex items-start justify-between gap-3">
            <p className="eyebrow text-night-sun!">
              {there?.flag} {card.tripName} · {fmtDate(card.at)}
            </p>
            <Postmark
              place={there?.place ?? card.trip.destination}
              year={year}
              top="Stamped"
              size={64}
              className="text-night-sun/80"
            />
          </div>
          <h1 className="display mt-2 break-words text-[30px] font-semibold leading-[1.12]">
            {card.question}
          </h1>
        </div>

        {/* Perforated ticket seam with stamped verdict seal */}
        <div className="relative flex items-center justify-end px-5 py-2">
          <div
            aria-hidden
            className="absolute inset-x-0 border-t border-dashed border-night-line"
          />
          <span
            aria-hidden
            className="absolute -left-2.5 h-5 w-5 rounded-full border border-night-sun/40 bg-paper"
          />
          <span
            aria-hidden
            className="absolute -right-2.5 h-5 w-5 rounded-full border border-night-sun/40 bg-paper"
          />
          <span
            className={`mono relative z-10 inline-flex -rotate-6 items-center gap-1.5 rounded border-2 bg-night-card px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${
              card.verdict === "yes"
                ? "border-night-yes text-night-yes-soft"
                : card.verdict === "no"
                  ? "border-night-no text-night-no-soft"
                  : "border-night-sun text-night-sun"
            }`}
          >
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
            {card.verdict === "refunded" ? "Voided" : `Resolved ${card.verdict}`}
          </span>
        </div>

        {/* Two-column tabular receipt */}
        <div className="px-5 pb-5 pt-3">
          {card.verdict === "refunded" ? (
            <p className="text-sm text-night-soft">Voided — everyone got their stamps back.</p>
          ) : (
            settled && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="min-w-0">
                  <p className="eyebrow text-night-soft!">Called it</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {card.winners.map((w) => (
                      <li key={w.name} className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-semibold">{w.name}</span>
                        <span className="mono shrink-0 font-bold text-night-up">
                          {fmtPies(w.profitC, { sign: true })}
                        </span>
                      </li>
                    ))}
                    {card.winners.length === 0 && <li className="text-night-soft">nobody</li>}
                  </ul>
                </div>
                <div className="min-w-0 border-l border-night-line pl-3 sm:pl-4">
                  <p className="eyebrow text-night-soft!">Missed it</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {card.losers.map((l) => (
                      <li key={l.name} className="flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-semibold text-night-ink/80">
                          {l.name}
                        </span>
                        <span className="mono shrink-0 font-bold text-night-no">
                          {fmtPies(l.profitC, { sign: true })}
                        </span>
                      </li>
                    ))}
                    {card.losers.length === 0 && <li className="text-night-soft">nobody</li>}
                  </ul>
                </div>
              </div>
            )
          )}

          <p className="mono mt-5 border-t border-night-line pt-3 text-center text-[11px] text-night-soft">
            {poolC > 0 ? (
              <>
                <Pies c={poolC} /> changed hands ·{" "}
              </>
            ) : null}
            Souvenir · stamps are never money
          </p>
        </div>
      </article>

      {/* Clean Viral Loop CTA */}
      <div className="card mt-5 flex items-center gap-3 p-4">
        <Logo size={38} className="shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="display text-base font-semibold leading-tight">
            Souvenir — the trip that actually happens.
          </p>
          <p className="mt-0.5 text-xs text-soft">
            Call who shows up, who&apos;s late, who pays. Free, play-money stamps only.
          </p>
        </div>
        <Link
          href={me ? routes.trips : routes.home}
          className="btn btn-ink min-h-10 shrink-0 px-3.5 text-xs"
        >
          {me ? "Your trips" : "Start yours"}
        </Link>
      </div>
    </div>
  );
}

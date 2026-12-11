"use client";

import Link from "next/link";
import { fmtPies, piesText } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { tripRecap } from "@/lib/views";
import { Avatar } from "./avatar";
import { firstName } from "./bill-label";
import { Pies } from "./pies";
import { Postmark } from "./postmark";
import { ShareRecap } from "./share-recap";
import { useOpenTrip } from "./trip-store";
import { BackLink, EmptyState } from "./ui";

export function RecapPage({
  eyebrow,
  place,
  year,
  over,
  minResolved,
}: {
  eyebrow: string;
  place: string;
  year: string;
  over: boolean;
  minResolved: number;
}) {
  const { tripId, me, t, roster, people, state, name: tripName } = useOpenTrip();
  const recap = tripRecap(state, roster, people, minResolved);
  const champion = recap.table[0];
  const name = (id: string) => {
    const p = people.get(id);
    return p ? firstName(p) : "Someone";
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <BackLink href={routes.members(tripId)}>The group</BackLink>
      </div>

      {recap.resolvedCount === 0 ? (
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-1 text-[30px] font-semibold leading-tight">{t.recapTitle}</h1>
          <p className="mt-1 text-sm text-soft">{t.recapSub}</p>
          <div className="mt-5">
            <EmptyState title={t.recapEmptyTitle} sub={t.recapEmptySub} />
          </div>
        </div>
      ) : (
        <>
          {/* Nocturnal Season Trophy Header */}
          <section className="rounded-[16px] border border-night-sun/40 bg-night-card p-5 text-night-ink">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="eyebrow text-night-sun!">{eyebrow}</p>
                <h1 className="display mt-1 text-[32px] font-semibold leading-tight">
                  {t.recapTitle}
                </h1>
                <p className="mt-1.5 text-sm text-night-soft">{t.recapSub}</p>
              </div>
              <Postmark
                place={place}
                year={year}
                top={over ? "Home" : "Live"}
                size={76}
                className="text-night-sun"
              />
            </div>

            <div className="mt-5 grid grid-cols-3 divide-x divide-night-line border-t border-night-line pt-4">
              <div className="min-w-0 pr-3">
                <p className="eyebrow text-night-soft!">Verdicts</p>
                <p className="mono mt-1 truncate text-2xl font-bold">{recap.resolvedCount}</p>
                <p className="mono text-[11px] text-night-soft">{recap.openCount} open</p>
              </div>
              <div className="min-w-0 px-3">
                <p className="eyebrow text-night-soft!">Stamps</p>
                <p className="mono mt-1 truncate text-2xl font-bold">{fmtPies(recap.totalPoolC)}</p>
                <p className="mono text-[11px] text-night-soft">in play</p>
              </div>
              <div className="min-w-0 pl-3">
                <p className="eyebrow text-night-soft!">Champion</p>
                <p className="display mt-1 truncate text-2xl font-semibold">
                  {champion ? firstName(champion.member) : "—"}
                </p>
                {champion && (
                  <p className="mono truncate text-[11px] font-semibold text-night-up">
                    {fmtPies(champion.profitC, { sign: true })}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Biggest Swings */}
          {(recap.biggestWin || recap.biggestLoss) && (
            <section className="flex flex-col gap-2">
              <h2 className="eyebrow">Biggest swings</h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {recap.biggestWin && (
                  <Swing label="Biggest win" swing={recap.biggestWin} kind="win" />
                )}
                {recap.biggestLoss && (
                  <Swing label="Biggest loss" swing={recap.biggestLoss} kind="loss" />
                )}
              </div>
            </section>
          )}

          {/* Rivalries */}
          {recap.rivalries.length > 0 && (
            <section className="card overflow-hidden">
              <div className="border-b border-line px-4 py-3">
                <h2 className="eyebrow">Rivalries</h2>
                <p className="mt-0.5 text-xs text-soft">
                  Who kept taking the other side of whom — and who came out ahead.
                </p>
              </div>
              <ul className="list">
                {recap.rivalries.slice(0, 6).map((r) => (
                  <li key={`${r.a}-${r.b}`} className="flex items-center gap-2.5 px-4 py-3 text-sm">
                    <span
                      className={`min-w-0 truncate font-semibold ${r.aWins > r.bWins ? "text-up" : ""}`}
                    >
                      {name(r.a)}
                    </span>
                    <span className="mono shrink-0 rounded border border-line bg-well px-2 py-0.5 text-xs font-bold">
                      {r.aWins} – {r.bWins}
                    </span>
                    <span
                      className={`min-w-0 truncate font-semibold ${r.bWins > r.aWins ? "text-up" : ""}`}
                    >
                      {name(r.b)}
                    </span>
                    <span className="mono ml-auto shrink-0 text-xs text-soft">
                      {r.clashes} {r.clashes === 1 ? "clash" : "clashes"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Final Table */}
          <section className="card overflow-hidden">
            <div className="border-b border-line px-4 py-3">
              <h2 className="eyebrow">Final table</h2>
            </div>
            <ol className="list">
              {recap.table.map((s, i) => (
                <li
                  key={s.member.id}
                  className={`flex items-center gap-3 px-4 py-3 text-sm ${
                    s.member.id === me.id ? "bg-sun-tint" : ""
                  }`}
                >
                  <span
                    className={`mono w-7 text-sm font-bold ${i === 0 ? "text-sun-deep" : "text-soft"}`}
                  >
                    #{i + 1}
                  </span>
                  <Avatar member={s.member} size={28} />
                  <Link
                    href={routes.member(tripId, s.member.id)}
                    className="min-w-0 flex-1 truncate font-semibold hover:underline"
                  >
                    {s.member.name}
                    {s.member.id === me.id && <span className="font-normal text-soft"> (you)</span>}
                  </Link>
                  <span className="mono text-xs text-soft">
                    {s.wins}–{s.losses}
                  </span>
                  <span
                    className={`mono w-16 text-right font-bold ${
                      s.profitC > 0 ? "text-up" : s.profitC < 0 ? "text-no-deep" : "text-soft"
                    }`}
                  >
                    <Pies c={s.profitC} sign />
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <ShareRecap
            tripName={tripName ?? t.sealedTripName}
            lines={recap.table
              .slice(0, 5)
              .map((s, i) => `${i + 1}. ${s.member.name} ${piesText(s.profitC, { sign: true })}`)}
            verdicts={recap.resolvedCount}
          />
        </>
      )}
    </div>
  );
}

function Swing({
  label,
  swing,
  kind,
}: {
  label: string;
  swing: { member: { name: string }; profitC: number; market: { id: string; question: string } };
  kind: "win" | "loss";
}) {
  const { tripId } = useOpenTrip();
  return (
    <Link
      href={routes.market(tripId, swing.market.id)}
      className={`block rounded-[14px] border p-4 transition-colors hover:border-ink/60 ${
        kind === "win" ? "border-up/30 bg-up-tint/60" : "border-no/30 bg-no-tint/60"
      }`}
    >
      <p className={`eyebrow ${kind === "win" ? "text-up!" : "text-no-deep!"}`}>{label}</p>
      <p className="mt-1 flex items-baseline gap-2 text-base font-bold">
        <span>{swing.member.name}</span>
        <span className={`mono ${kind === "win" ? "text-up" : "text-no-deep"}`}>
          <Pies c={swing.profitC} sign />
        </span>
      </p>
      <p className="display mt-1.5 line-clamp-2 text-sm italic text-soft">
        “{swing.market.question}”
      </p>
    </Link>
  );
}

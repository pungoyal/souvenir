"use client";

import Link from "next/link";
import { fmtPct, fmtPies } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { leaderboard, type MemberStats, tripRecap } from "@/lib/views";
import { Avatar } from "./avatar";
import { firstName } from "./bill-label";
import { Pies } from "./pies";
import { KeyStatus } from "./sealed";
import { useOpenTrip } from "./trip-store";
import { tone } from "./ui";

/** Its only stats source is `leaderboard` (plus `tripRecap` for the season teaser); passkeys come from the server. */
export function Leaderboard({
  minResolved,
  passkeys,
}: {
  minResolved: number;
  passkeys: string[];
}) {
  const { tripId, me, t, roster, people, state, unreadable } = useOpenTrip();
  const { ranked, unranked } = leaderboard(state, roster, minResolved);
  const recap = tripRecap(state, roster, people, minResolved);
  const held = new Set(passkeys);
  const nameOf = (id: string) => {
    const p = people.get(id);
    return p ? firstName(p) : "Someone";
  };

  const leader = recap.table[0] ?? null;
  const biggestSwing = recap.biggestWin ?? recap.biggestLoss;
  const topRivalry = recap.rivalries[0] ?? null;

  const rowOf = (s: MemberStats, rank: number | null) => (
    <Row
      key={s.member.id}
      s={s}
      rank={rank}
      isMe={s.member.id === me.id}
      hasPasskey={held.has(s.member.id)}
      tripId={tripId}
      minResolved={minResolved}
    />
  );

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* Nocturnal Season Recap Trophy Teaser */}
      {recap.resolvedCount > 0 && (
        <Link
          href={routes.recap(tripId)}
          className="block rounded-[14px] border border-night-sun/35 bg-night-card p-4 text-night-ink transition-colors hover:border-night-sun/70"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-night-sun!">
                Season recap · {recap.resolvedCount}{" "}
                {recap.resolvedCount === 1 ? "verdict" : "verdicts"}
              </p>
              <p className="display mt-1 text-2xl font-semibold leading-tight">{t.recapTitle}</p>
            </div>
            <span className="mono shrink-0 rounded border border-dashed border-night-sun/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-night-sun">
              Stamped
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-3 divide-x divide-night-line border-y border-night-line py-2.5 text-xs">
            <div className="min-w-0 pr-2">
              <p className="eyebrow text-[10px]! text-night-soft!">Leader</p>
              <p className="mono mt-0.5 truncate font-semibold text-night-ink">
                {leader
                  ? `${firstName(leader.member)} ${fmtPies(leader.profitC, { sign: true })}`
                  : "—"}
              </p>
            </div>
            <div className="min-w-0 px-2">
              <p className="eyebrow text-[10px]! text-night-soft!">Biggest swing</p>
              <p className="mono mt-0.5 truncate font-semibold text-night-ink">
                {biggestSwing
                  ? `${firstName(biggestSwing.member)} ${fmtPies(biggestSwing.profitC, { sign: true })}`
                  : "—"}
              </p>
            </div>
            <div className="min-w-0 pl-2">
              <p className="eyebrow text-[10px]! text-night-soft!">Top rivalry</p>
              <p className="mono mt-0.5 truncate font-semibold text-night-ink">
                {topRivalry
                  ? `${nameOf(topRivalry.a)} ${topRivalry.aWins}–${topRivalry.bWins} ${nameOf(topRivalry.b)}`
                  : "—"}
              </p>
            </div>
          </div>

          <p className="mt-2.5 flex items-center justify-between text-xs font-semibold text-night-sun">
            <span>Open full recap &amp; share</span>
            <span aria-hidden>↗</span>
          </p>
        </Link>
      )}

      {/* Unified Ranked Table */}
      <section className="card overflow-hidden">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="display text-[22px] font-semibold leading-tight">{t.leaderboardTitle}</h2>
          <p className="mt-0.5 text-xs text-soft">{t.leaderboardSub(minResolved)}</p>
        </div>
        <ul className="list">
          {ranked.map((s, i) => rowOf(s, i + 1))}
          {unranked.length > 0 && (
            <li className="eyebrow bg-well px-4 py-2">Still warming up · {t.calibratingSub}</li>
          )}
          {unranked.map((s) => rowOf(s, null))}
        </ul>
      </section>

      {unreadable > 0 && (
        <p className="text-xs text-soft">
          {unreadable} {unreadable === 1 ? "entry" : "entries"} on this trip wouldn&apos;t open on
          this phone.
        </p>
      )}
    </div>
  );
}

/** `rank` is null below the line, where the cell shows progress towards being ranked instead. */
function Row({
  s,
  rank,
  isMe,
  hasPasskey,
  tripId,
  minResolved,
}: {
  s: MemberStats;
  rank: number | null;
  isMe: boolean;
  hasPasskey: boolean;
  tripId: string;
  minResolved: number;
}) {
  return (
    <li className={`flex items-center gap-3 px-4 py-3 ${isMe ? "bg-sun-tint" : ""}`}>
      <span className="mono w-7 shrink-0 text-center text-soft">
        {rank === null ? (
          <span className="text-xs">
            {s.resolvedCount}/{minResolved}
          </span>
        ) : (
          <span className="text-sm font-bold text-ink">#{rank}</span>
        )}
      </span>
      <Avatar member={s.member} size={38} />
      <div className="min-w-0 flex-1">
        <Link
          href={routes.member(tripId, s.member.id)}
          className="flex min-h-10 flex-col justify-center"
        >
          <span className="flex items-center gap-1.5 truncate text-sm font-semibold">
            <span className="truncate">{isMe ? "You" : s.member.name}</span>
            {s.role === "organiser" && (
              <span className="mono shrink-0 rounded bg-well px-1.5 py-0.5 text-[10px] font-medium text-soft">
                organiser
              </span>
            )}
          </span>
          <span className="mono truncate text-xs text-soft">
            {s.resolvedCount === 0
              ? "no verdicts yet"
              : `${s.wins} right, ${s.losses} wrong${s.roi === null ? "" : ` · ${fmtPct(s.roi)}`}`}
          </span>
        </Link>
        {!hasPasskey && <p className="text-xs text-soft">no passkey yet</p>}
        <KeyStatus memberId={s.member.id} name={s.member.name} />
      </div>
      <span
        className={`mono shrink-0 text-base font-bold ${tone(s.netC)}`}
        title="Net stamps on this trip"
      >
        <Pies c={s.netC} sign />
      </span>
    </li>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import type { FxRate } from "@/lib/fx";
import { fmtPies, stampsWord } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { CURRENCY_SYMBOL, type Currency, fmtMoney } from "@/lib/split";
import type { StarterTrip } from "@/lib/starters";
import type { Atmosphere } from "@/lib/talk";
import { myMoney, type Need, needsYou, standing } from "@/lib/today";
import type { TripClock } from "@/lib/trips";
import { inbox, phrasebook } from "@/lib/views";
import { AskBox } from "./ask-box";
import { Avatar } from "./avatar";
import { firstName } from "./bill-label";
import { InboxRows } from "./inbox-page";
import { MarketCard } from "./market-card";
import { Postmark } from "./postmark";
import { seenMarkets } from "./seen";
import { Starters, useStarters } from "./starters";
import { useOpenTrip } from "./trip-store";
import { Chevron, PlayTriangle, tone } from "./ui";

const CALLS_SHOWN = 2;

export interface Greeting {
  native: string;
  roman: string | null;
  lang: string;
}

export function Today({
  clock,
  greeting,
  destination,
  flag,
  atmosphere,
  place,
  dateRange,
  year,
  month,
  currencies,
  rate,
  canInvite,
  talkLabel,
  starterTrip,
}: {
  clock: TripClock;
  greeting: Greeting;
  destination: string;
  flag: string;
  atmosphere: Atmosphere;
  place: string;
  dateRange: string | null;
  year: string;
  month: string | null;
  currencies: readonly Currency[];
  rate: FxRate | null;
  canInvite: boolean;
  talkLabel: string | null;
  starterTrip: StarterTrip;
}) {
  const { tripId, me, t, roster, people, state, seenAt, maxStakePies } = useOpenTrip();
  const [seen] = useState(() => seenMarkets(tripId));
  const needs = needsYou(state, people, me.id, seenAt, new Date(), seen);
  const mentions = needs.filter((n) => n.kind === "mention");
  const calls = needs.filter((n) => n.kind === "call");
  const resolves = needs.filter((n) => n.kind === "resolve");
  const money = myMoney(state, people, me.id, currencies, rate);
  const count = needs.length;

  const score = standing(state, roster, me.id);
  const news = inbox(state, people, me.id, seenAt);
  const fresh = news.items.filter((i) => i.unread && i.kind !== "mention").slice(0, 3);
  const kept = phrasebook(state).slice(0, 4);
  const drafts = useStarters(starterTrip, clock.phase === "before").slice(0, 3);

  const hello = `${greeting.roman ?? greeting.native}, ${firstName(me)}`;
  const postmarkTop =
    clock.phase === "before"
      ? "Soon"
      : clock.phase === "after"
        ? "Home"
        : clock.day !== null
          ? `Day ${clock.day}`
          : destination;
  const primaryMoney = money[0] ?? null;
  // Hide empty placeholder stats while the organiser is still setting up solo.
  const soloSetup = roster.length <= 1 && !score && !primaryMoney;
  const currencyBadge = currencies
    .map((c) => `${c.toUpperCase()} ${CURRENCY_SYMBOL[c]}`)
    .join(" / ");

  return (
    <div className="flex flex-col gap-5">
      {/* Physical Flighty / Apple Wallet Boarding-Pass Hero */}
      <section className={`ticket atmo-${atmosphere}`}>
        <FlightArcs />
        <div className="relative p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="eyebrow flex flex-wrap items-center gap-1.5 text-night-sun!">
                {greeting.roman && (
                  <span lang={greeting.lang} className="text-xs font-semibold normal-case">
                    {greeting.native}
                  </span>
                )}
                {greeting.roman && <span aria-hidden>·</span>}
                <span>{hello}</span>
                <span aria-hidden className="text-night-up">
                  ●
                </span>
                <span className="text-night-soft">Boarding pass</span>
              </p>

              {clock.phase === "during" && clock.day !== null ? (
                <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="display shrink-0 text-[54px] font-bold leading-[0.95] tracking-tight text-night-ink sm:text-[68px]">
                    DAY {clock.day}
                  </h1>
                  <div className="flex min-w-0 flex-col">
                    {clock.length && (
                      <span className="mono text-sm font-semibold uppercase tracking-wider text-night-soft">
                        of {clock.length}
                      </span>
                    )}
                    <span className="mono truncate text-xs font-semibold uppercase tracking-wider text-night-up">
                      {place}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="display mt-1.5 break-words text-[32px] font-bold leading-[1.06] text-night-ink sm:text-[42px]">
                    {place}
                  </h1>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {dateRange && (
                      <span className="mono rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-night-ink">
                        {dateRange}
                      </span>
                    )}
                    {clock.length && (
                      <span className="mono text-[11px] font-semibold uppercase tracking-wider text-night-soft">
                        {clock.length} {clock.length === 1 ? "day" : "days"}
                      </span>
                    )}
                    {clock.phase === "undated" && canInvite && (
                      <Link
                        href={routes.settings(tripId)}
                        className="mono rounded-full border border-night-sun/40 bg-night-sun/15 px-3 py-1 text-[11px] font-semibold text-night-sun hover:bg-night-sun/25"
                      >
                        + Add trip dates
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
              {clock.phase === "before" && clock.toGo !== null && (
                <div className="flex items-baseline gap-2.5">
                  <span className="display text-[60px] font-bold leading-none tracking-tight text-night-ink sm:text-[72px]">
                    {clock.toGo}
                  </span>
                  <span className="mono flex flex-col text-[11px] font-semibold uppercase leading-tight tracking-wider text-night-soft">
                    <span>{clock.toGo === 1 ? "day" : "days"}</span>
                    <span>to go</span>
                  </span>
                </div>
              )}
              <Postmark
                place={place}
                year={year}
                top={postmarkTop}
                bottom={month ?? undefined}
                size={74}
                className="text-night-sun/90"
              />
            </div>
          </div>
        </div>

        {/* Die-cut semicircular notches + dashed tear-line */}
        <div className="ticket-divider flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 -space-x-2">
              {roster.slice(0, 6).map((m) => (
                <span key={m.id} className="rounded-full ring-2 ring-night-card">
                  <Avatar member={m} size={28} />
                </span>
              ))}
              {roster.length > 6 && (
                <span className="mono flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[10px] font-bold text-night-ink ring-2 ring-night-card">
                  +{roster.length - 6}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-night-ink">
                {roster.length === 1
                  ? "You're first at the table"
                  : `${roster.length} in · End-to-end sealed`}
              </p>
              <p className="mono truncate text-[10px] uppercase tracking-wider text-night-soft">
                {flag} {destination}
                {canInvite && (clock.phase === "before" || roster.length === 1)
                  ? ` · ${currencyBadge}`
                  : ""}
              </p>
            </div>
          </div>

          {canInvite && (clock.phase === "before" || roster.length === 1) ? (
            <Link
              href={`${routes.members(tripId)}#invite`}
              className="btn btn-no min-h-10 shrink-0 rounded-xl px-4 text-xs font-bold shadow-sm"
            >
              Invite crew →
            </Link>
          ) : (
            <span className="mono rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[11px] font-semibold text-night-soft">
              {currencyBadge}
            </span>
          )}
        </div>
      </section>

      {clock.phase === "after" && (
        <Link
          href={routes.recap(tripId)}
          className="ticket atmo-twilight flex items-center justify-between gap-3 p-5"
        >
          <span>
            <span className="eyebrow block text-night-sun!">Season recap</span>
            <span className="display mt-0.5 block text-2xl font-bold">{t.recapTitle}</span>
            <span className="mt-0.5 block text-xs text-night-soft">
              The whole trip, summed up and ready for the group chat.
            </span>
          </span>
          <span className="text-night-sun">
            <Chevron />
          </span>
        </Link>
      )}

      {/* Asymmetrical Bento Workspace Grid */}
      <div className="grid gap-5 xl:grid-cols-12 xl:items-start">
        {/* Primary Action Column */}
        <div className="flex min-w-0 flex-col gap-5 xl:col-span-7">
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="display text-2xl font-bold">Needs you</h2>
                {count > 0 && (
                  <span className="mono inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-no px-1.5 text-[11px] font-bold text-on-no">
                    {count}
                  </span>
                )}
              </div>
              {count > 0 && <span className="eyebrow">Live queue</span>}
            </div>

            {count === 0 && (
              <div className="card flex flex-col gap-3 p-4">
                <p className="text-sm text-soft">
                  Nothing&apos;s waiting on you. Put a call on the record or enjoy the trip.
                </p>
                <AskBox tripId={tripId} placeholder={t.questionPlaceholder} />
              </div>
            )}

            {calls
              .slice(0, CALLS_SHOWN)
              .map(
                (n) =>
                  n.kind === "call" && <MarketCard key={n.view.market.id} view={n.view} compact />,
              )}

            {calls.length > CALLS_SHOWN && (
              <Link href={routes.calls(tripId)} className="btn btn-line text-xs">
                {calls.length - CALLS_SHOWN} more open{" "}
                {calls.length - CALLS_SHOWN === 1 ? "call" : "calls"} in Calls →
              </Link>
            )}

            {resolves.map(
              (n) =>
                n.kind === "resolve" && (
                  <Link
                    key={n.view.market.id}
                    href={`${routes.market(tripId, n.view.market.id)}#resolve`}
                    className="card flex flex-col gap-3.5 p-4 transition-colors hover:border-yes/50 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="eyebrow flex items-center gap-1.5">
                        <span aria-hidden className="h-2 w-2 rounded-full bg-no" />
                        Yours to resolve
                      </span>
                      <span className="mono rounded-full border border-sun/35 bg-sun-tint px-2.5 py-0.5 text-[11px] font-bold text-sun-deep">
                        {fmtPies(n.view.yesPoolC + n.view.noPoolC)}{" "}
                        {stampsWord(n.view.yesPoolC + n.view.noPoolC)}
                      </span>
                    </div>
                    <p className="display break-words text-[21px] font-bold leading-snug">
                      {n.view.market.question}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                      <div className="flex items-center gap-2">
                        <span className="mono rounded-full border border-yes/30 bg-yes-tint px-2.5 py-1 text-xs font-bold text-yes-deep">
                          YES · {fmtPies(n.view.yesPoolC)}
                        </span>
                        <span className="mono rounded-full border border-no/30 bg-no-tint px-2.5 py-1 text-xs font-bold text-no-deep">
                          NO · {fmtPies(n.view.noPoolC)}
                        </span>
                      </div>
                      <span className="btn btn-yes min-h-9 rounded-xl px-4 text-xs font-bold">
                        Resolve →
                      </span>
                    </div>
                  </Link>
                ),
            )}

            {mentions.map((n) => n.kind === "mention" && <Mention key={n.commentId} need={n} />)}
          </section>

          {drafts.length > 0 && (
            <section className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="display text-xl font-bold">
                  {clock.phase === "before" ? "Ask before you leave" : t.startersHeading}
                </h2>
                <span className="eyebrow">
                  {drafts.length} {drafts.length === 1 ? "prompt" : "prompts"} ready
                </span>
              </div>
              <p className="text-sm text-soft">{t.startersSub}</p>
              <Starters tripId={tripId} drafts={drafts} />
            </section>
          )}
        </div>

        {/* Right Telemetry / Crew Pulse Column */}
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          {soloSetup ? (
            <>
              <section className="card pulse-sun flex flex-col gap-3.5 p-5">
                <p className="eyebrow text-no-deep">Rally your crew</p>
                <div>
                  <h2 className="display text-xl font-bold leading-tight">
                    Drop one link in the group chat
                  </h2>
                  <p className="mt-1 text-sm text-soft">
                    Friends tap it, pick a name, and join your sealed table with a passkey.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-line bg-well/60 px-3 py-2.5">
                  <Avatar member={me} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{me.name}</p>
                    <p className="mono text-[10px] font-semibold uppercase tracking-wider text-up">
                      {canInvite ? "Organiser" : "Member"} · Key ready
                    </p>
                  </div>
                </div>
                {canInvite && (
                  <Link
                    href={`${routes.members(tripId)}#invite`}
                    className="btn btn-ink h-11 w-full text-sm"
                  >
                    Create group invite link →
                  </Link>
                )}
              </section>

              <section className="card flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">Trip setup</p>
                  {canInvite && (
                    <Link
                      href={routes.settings(tripId)}
                      className="text-xs font-semibold text-link hover:underline"
                    >
                      Edit
                    </Link>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="mono rounded-full border border-up/35 bg-up-tint px-2.5 py-1 text-xs font-semibold text-up">
                    {currencyBadge}
                  </span>
                  <span className="mono rounded-full border border-line bg-well px-2.5 py-1 text-xs font-semibold text-ink">
                    Cap {maxStakePies} stamps
                  </span>
                  {talkLabel && (
                    <Link
                      href={routes.talk(tripId)}
                      className="mono rounded-full border border-no/30 bg-no-tint px-2.5 py-1 text-xs font-semibold text-no-deep hover:opacity-90"
                    >
                      {talkLabel} ready ↗
                    </Link>
                  )}
                </div>
              </section>
            </>
          ) : (
            <section className="grid grid-cols-2 gap-3 xl:grid-cols-1">
              {score ? (
                <Link
                  href={routes.members(tripId)}
                  className="card pulse-yes flex min-w-0 flex-col justify-between p-4 transition-transform hover:-translate-y-0.5"
                >
                  <span className="eyebrow text-yes-deep">Stamps standing</span>
                  <span
                    className={`mono mt-2 truncate text-lg font-bold leading-none sm:text-[26px] ${tone(score.profitC)}`}
                  >
                    {score.profitC === 0
                      ? "Level"
                      : `${fmtPies(score.profitC, { sign: true })} ${stampsWord(score.profitC)}`}
                  </span>
                  <span className="mt-2 truncate text-xs text-soft">
                    {score.profitC === score.leadC
                      ? "Leading the table"
                      : `${listNames(score.leaders.map(firstName))} leads (${fmtPies(score.leadC, { sign: true })})`}
                  </span>
                </Link>
              ) : (
                <Link
                  href={routes.calls(tripId)}
                  className="card pulse-yes flex min-w-0 flex-col justify-between p-4 transition-transform hover:-translate-y-0.5"
                >
                  <span className="eyebrow text-yes-deep">Stamps</span>
                  <span className="display mt-2 truncate text-xl font-bold leading-tight">
                    No verdicts yet
                  </span>
                  <span className="mt-2 truncate text-xs text-soft">Make the first call →</span>
                </Link>
              )}

              <Link
                href={routes.bills(tripId)}
                className="card pulse-up flex min-w-0 flex-col justify-between p-4 transition-transform hover:-translate-y-0.5"
              >
                <span className="eyebrow text-up">Money ledger</span>
                {primaryMoney ? (
                  <>
                    <span
                      className={`mono mt-2 truncate text-lg font-bold leading-none sm:text-[26px] ${tone(primaryMoney.netC)}`}
                    >
                      {primaryMoney.netC > 0 ? "Owed " : "Owe "}
                      {fmtMoney(primaryMoney.currency, Math.abs(primaryMoney.netC))}
                    </span>
                    <span className="mt-2 truncate text-xs text-soft">
                      {money.length > 1
                        ? `${fmtMoney(money[1].currency, money[1].netC, { sign: true })} · `
                        : ""}
                      <span className="font-semibold text-up">Settle →</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="mono mt-2 truncate text-lg font-bold leading-none text-up sm:text-[26px]">
                      Square
                    </span>
                    <span className="mt-2 truncate text-xs text-soft">Log a bill →</span>
                  </>
                )}
              </Link>
            </section>
          )}

          {talkLabel && kept.length > 0 && clock.phase !== "after" && (
            <section className="card flex flex-col gap-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="eyebrow">Say it again</h2>
                <Link href={routes.talk(tripId)} className="eyebrow text-no-deep hover:underline">
                  Open {talkLabel} →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {kept.map((p) => (
                  <Link
                    key={p.id}
                    href={`${routes.talk(tripId)}#kept`}
                    className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border border-line bg-well/60 px-3 text-xs font-semibold text-ink hover:bg-well"
                  >
                    <span className="text-no">
                      <PlayTriangle size={9} />
                    </span>
                    <span className="truncate">{p.side === "us" ? p.heard : p.slug}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {news.unreadCount > 0 && (
            <section className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="display text-lg font-bold">Since you looked</h2>
                <Link
                  href={routes.inbox(tripId)}
                  className="flex min-h-9 items-center text-xs font-semibold text-link hover:underline"
                >
                  See all {news.unreadCount} →
                </Link>
              </div>
              {fresh.length > 0 && <InboxRows items={fresh} plain />}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function FlightArcs() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 220"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.12]"
      fill="none"
    >
      <path d="M-20 190 Q 220 20 660 110" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M-20 140 Q 300 220 660 30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <circle cx="520" cy="60" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
    </svg>
  );
}

function Mention({ need }: { need: Extract<Need, { kind: "mention" }> }) {
  const { tripId } = useOpenTrip();
  const href = need.market ? `${routes.market(tripId, need.market.id)}#talk` : routes.bills(tripId);
  return (
    <article className="card flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar member={need.actor} size={24} />
          <span className="truncate text-xs text-soft">
            <span className="font-semibold text-ink">{need.actor.name}</span> tagged you
            {need.bill ? " on a bill" : ""}
          </span>
        </div>
        <Link href={href} className="shrink-0 text-xs font-semibold text-no-deep hover:underline">
          Reply →
        </Link>
      </div>
      <p className="display break-words text-[17px] font-medium leading-snug text-ink">
        “{need.body}”
      </p>
      <p className="truncate text-xs text-soft">{need.market?.question ?? need.bill?.label}</p>
    </article>
  );
}

function listNames(names: string[]): string {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

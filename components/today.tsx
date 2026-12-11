"use client";

import Link from "next/link";
import { useState } from "react";
import type { FxRate } from "@/lib/fx";
import { fmtPies, stampsWord } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { type Currency, fmtMoney } from "@/lib/split";
import type { StarterTrip } from "@/lib/starters";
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
  place,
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
  place: string;
  year: string;
  month: string | null;
  currencies: readonly Currency[];
  rate: FxRate | null;
  canInvite: boolean;
  talkLabel: string | null;
  starterTrip: StarterTrip;
}) {
  const { tripId, me, t, roster, people, state, seenAt } = useOpenTrip();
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
          : "Trip";
  const primaryMoney = money[0] ?? null;

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Hero Keepsake Card */}
      <section className="relative overflow-hidden rounded-[14px] border border-sun/35 bg-sun-tint p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {greeting.roman && (
              <p lang={greeting.lang} className="text-sm font-semibold text-sun-deep">
                {greeting.native}
              </p>
            )}
            <h1 className="display mt-0.5 break-words text-[28px] font-semibold leading-tight text-ink">
              {hello}
            </h1>
            {clock.phase === "before" && clock.toGo !== null && (
              <p className="mt-1.5 flex items-baseline gap-2">
                <span className="display text-[38px] font-semibold leading-none text-ink">
                  {clock.toGo}
                </span>
                <span className="eyebrow text-sun-deep!">
                  {clock.toGo === 1 ? "day to go" : "days to go"}
                </span>
              </p>
            )}
            {clock.phase === "undated" && canInvite && (
              <Link
                href={routes.settings(tripId)}
                className="mt-1 inline-flex min-h-8 items-center text-xs font-semibold text-sun-deep underline"
              >
                Add the trip&apos;s dates →
              </Link>
            )}
          </div>
          <Postmark
            place={place}
            year={year}
            top={postmarkTop}
            bottom={month ?? undefined}
            size={76}
            className="text-sun-deep"
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-sun/20 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex shrink-0 -space-x-2">
              {roster.slice(0, 6).map((m) => (
                <span key={m.id} className="rounded-full ring-2 ring-sun-tint">
                  <Avatar member={m} size={26} />
                </span>
              ))}
            </div>
            <span className="eyebrow truncate text-sun-deep!">
              {roster.length} in · sealed on phones
            </span>
          </div>
          {clock.phase === "before" && canInvite && (
            <Link
              href={`${routes.members(tripId)}#invite`}
              className="btn btn-ink min-h-9 shrink-0 px-3 text-xs"
            >
              Invite
            </Link>
          )}
        </div>
      </section>

      {clock.phase === "after" && (
        <Link
          href={routes.recap(tripId)}
          className="flex items-center justify-between gap-3 rounded-[14px] border border-sun/40 bg-night p-4 text-night-ink"
        >
          <span>
            <span className="eyebrow block text-sun!">Season recap</span>
            <span className="display mt-0.5 block text-2xl font-semibold">{t.recapTitle}</span>
            <span className="mt-0.5 block text-xs text-night-soft">
              The whole trip, summed up and ready for the group chat.
            </span>
          </span>
          <span className="text-sun">
            <Chevron />
          </span>
        </Link>
      )}

      {/* Focused Triage Queue */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="display text-[22px] font-semibold">Needs you</h2>
            {count > 0 && (
              <span className="mono inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-paper">
                {count}
              </span>
            )}
          </div>
          {count > 0 && <span className="eyebrow">Live queue</span>}
        </div>

        {count === 0 && (
          <p className="card px-4 py-4 text-sm text-soft">
            Nothing&apos;s waiting on you. Ask the group something, or enjoy the trip.
          </p>
        )}

        {calls
          .slice(0, CALLS_SHOWN)
          .map(
            (n) => n.kind === "call" && <MarketCard key={n.view.market.id} view={n.view} compact />,
          )}

        {calls.length > CALLS_SHOWN && (
          <Link href={routes.calls(tripId)} className="btn btn-line h-10 text-xs">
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
                className="card flex items-center justify-between gap-3 px-4 py-3 hover:border-sun"
              >
                <span className="min-w-0">
                  <span className="eyebrow block text-sun-deep!">
                    Yours to resolve · {fmtPies(n.view.yesPoolC + n.view.noPoolC)}{" "}
                    {stampsWord(n.view.yesPoolC + n.view.noPoolC)}
                  </span>
                  <span className="display mt-0.5 block break-words text-lg font-semibold leading-snug">
                    {n.view.market.question}
                  </span>
                </span>
                <span className="text-soft">
                  <Chevron />
                </span>
              </Link>
            ),
        )}

        {mentions.map((n) => n.kind === "mention" && <Mention key={n.commentId} need={n} />)}
      </section>

      {/* Two-Column Glance Strip: Strict visual separation between Stamps and Real Money */}
      {(score || primaryMoney || clock.phase === "before") && (
        <section className="grid grid-cols-2 gap-2.5">
          {score ? (
            <Link
              href={routes.members(tripId)}
              className="card flex flex-col justify-between p-3.5 hover:border-ink/40"
            >
              <span className="eyebrow">Stamps standing</span>
              <span
                className={`mono mt-1.5 text-xl font-bold leading-tight ${
                  score.profitC > 0
                    ? "text-yes-deep"
                    : score.profitC < 0
                      ? "text-no-deep"
                      : "text-ink"
                }`}
              >
                {score.profitC === 0
                  ? "Level"
                  : `${fmtPies(score.profitC, { sign: true })} ${stampsWord(score.profitC)}`}
              </span>
              <span className="mt-1 truncate text-xs text-soft">
                {score.profitC === score.leadC
                  ? "Leading the table"
                  : `${listNames(score.leaders.map(firstName))} leads (${fmtPies(score.leadC, { sign: true })})`}
              </span>
            </Link>
          ) : (
            <Link
              href={routes.calls(tripId)}
              className="card flex flex-col justify-between p-3.5 hover:border-ink/40"
            >
              <span className="eyebrow">Stamps</span>
              <span className="display mt-1.5 text-lg font-semibold leading-tight">
                No verdicts yet
              </span>
              <span className="mt-1 text-xs text-soft">Make the first call →</span>
            </Link>
          )}

          <Link
            href={routes.bills(tripId)}
            className="flex flex-col justify-between rounded-[14px] border border-line border-t-2 border-t-up bg-ledger p-3.5 hover:border-up/60"
          >
            <span className="eyebrow">Money ledger</span>
            {primaryMoney ? (
              <>
                <span
                  className={`mono mt-1.5 text-xl font-bold leading-tight ${tone(primaryMoney.netC)}`}
                >
                  {primaryMoney.netC > 0 ? "Owed " : "Owe "}
                  {fmtMoney(primaryMoney.currency, Math.abs(primaryMoney.netC))}
                </span>
                <span className="mt-1 truncate text-xs text-soft">
                  {money.length > 1
                    ? `+ ${fmtMoney(money[1].currency, Math.abs(money[1].netC))} · `
                    : ""}
                  <span className="font-semibold text-up">Settle →</span>
                </span>
              </>
            ) : (
              <>
                <span className="mono mt-1.5 text-xl font-bold leading-tight text-up">Square</span>
                <span className="mt-1 truncate text-xs text-soft">Log a bill →</span>
              </>
            )}
          </Link>
        </section>
      )}

      {count === 0 && <AskBox tripId={tripId} placeholder={t.questionPlaceholder} />}

      {talkLabel && kept.length > 0 && clock.phase !== "after" && (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="eyebrow">Say it again</h2>
            <Link href={routes.talk(tripId)} className="eyebrow text-sun-deep! hover:underline">
              Open {talkLabel} →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {kept.map((p) => (
              <Link
                key={p.id}
                href={`${routes.talk(tripId)}#kept`}
                className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-ink hover:bg-well"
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
            <h2 className="display text-xl font-semibold">Since you looked</h2>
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

      {drafts.length > 0 && (
        <section className="flex flex-col gap-1">
          <h2 className="display text-xl font-semibold">
            {clock.phase === "before" ? "Ask before you leave" : t.startersHeading}
          </h2>
          <p className="text-sm text-soft">{t.startersSub}</p>
          <Starters tripId={tripId} drafts={drafts} />
        </section>
      )}
    </div>
  );
}

function Mention({ need }: { need: Extract<Need, { kind: "mention" }> }) {
  const { tripId } = useOpenTrip();
  const href = need.market ? `${routes.market(tripId, need.market.id)}#talk` : routes.bills(tripId);
  return (
    <article className="card flex flex-col gap-2 px-4 py-3">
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
      <p className="display break-words text-[17px] italic leading-snug text-ink">“{need.body}”</p>
      <p className="truncate text-xs text-soft">{need.market?.question ?? need.bill?.label}</p>
    </article>
  );
}

function listNames(names: string[]): string {
  if (names.length <= 2) return names.join(" and ");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

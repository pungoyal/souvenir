"use client";

import Link from "next/link";
import { useEffect } from "react";
import { fmtDate, timeAgo } from "@/lib/format";
import { fmtPies, stampsWord } from "@/lib/pies";
import { routes } from "@/lib/routes";
import { marketActivity, marketCard, marketComments, marketView, reactors } from "@/lib/views";
import { ActivityFeed } from "./activity";
import { Avatar } from "./avatar";
import { BetPanel } from "./bet-panel";
import { CommentsSection } from "./comments";
import { Pies } from "./pies";
import { PoolBar } from "./pool-bar";
import { ReactionBar } from "./reaction-bar";
import { ReopenPanel } from "./reopen-panel";
import { ResolvePanel } from "./resolve-panel";
import { markMarketSeen } from "./seen";
import { ShareCard } from "./share-card";
import { SideChip, StatusChip } from "./side-chip";
import { useOpenTrip } from "./trip-store";
import { BackLink } from "./ui";

export function MarketPage({
  marketId,
  published,
}: {
  marketId: string;
  /** Whether a card is up for it — the one thing about a prediction the server knows. */
  published: boolean;
}) {
  const { tripId, me, lingo, t, people, state, append } = useOpenTrip();
  const m = state.markets.get(marketId);

  // Noted on this phone in an effect, so a link prefetch never counts.
  const opened = !!m;
  useEffect(() => {
    if (opened) markMarketSeen(tripId, marketId);
  }, [opened, tripId, marketId]);

  if (!m) {
    return (
      <div>
        <BackLink href={routes.calls(tripId)}>Calls</BackLink>
        <p className="mt-6 text-sm text-soft">That question isn&apos;t on this trip.</p>
      </div>
    );
  }

  const view = marketView(state, people, m, me.id);
  const { market, creator } = view;
  const { activity, settlements } = marketActivity(state, people, marketId);
  const isOpen = market.status === "open";
  const totalPoolC = view.yesPoolC + view.noPoolC;
  const mine = market.creatorId === me.id;
  const comments = marketComments(state, people, marketId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <BackLink href={routes.calls(tripId)}>Calls</BackLink>
        <StatusChip status={market.status} />
      </div>

      {/* Hero Prediction Block */}
      <section className="card flex flex-col gap-3.5 p-4">
        <p className="eyebrow">
          {mine ? "You asked" : `${creator.name} asked`} · {timeAgo(market.createdAt)}
          {totalPoolC > 0 && ` · ${fmtPies(totalPoolC)} ${stampsWord(totalPoolC)} in pool`}
        </p>
        <h1 className="display break-words text-[28px] font-semibold leading-tight">
          {market.question}
        </h1>

        <PoolBar
          yesPoolC={view.yesPoolC}
          noPoolC={view.noPoolC}
          participants={view.participants}
          meId={me.id}
          lingo={lingo}
        />

        {isOpen && <BetPanel marketId={market.id} mySide={view.mySide} myStakeC={view.myStakeC} />}

        <div className="border-t border-line pt-3">
          <ReactionBar
            marketId={market.id}
            meId={me.id}
            upvoters={reactors(state, people, marketId, "upvote")}
            watchers={reactors(state, people, marketId, "watch")}
            open={isOpen}
          />
        </div>
      </section>

      {/* Resolved Verdict Card */}
      {!isOpen && (
        <section className="card p-4">
          <p className="eyebrow">Verdict on the record</p>
          <p className="display mt-1 text-2xl font-semibold">
            {market.status === "refunded"
              ? "Voided. Every stamp went back."
              : `${mine ? "You" : creator.name} resolved it ${market.status.toUpperCase()}.`}
          </p>
          {market.resolvedAt && (
            <p className="mono mt-0.5 text-xs text-soft">{fmtDate(market.resolvedAt)}</p>
          )}
          {market.resolutionNote && (
            <p className="mt-2.5 whitespace-pre-wrap break-words rounded-[10px] border border-line bg-well/60 px-3 py-2 text-sm">
              {market.resolutionNote}
            </p>
          )}
          {settlements.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="eyebrow">
                Where the <Pies c={totalPoolC} /> pool went
              </p>
              <ul className="mt-2 space-y-2">
                {settlements.map((s) => (
                  <li key={s.row.id} className="flex items-center gap-2 text-sm">
                    <Avatar member={s.member} size={24} />
                    <span className="font-semibold">{s.member.name}</span>
                    <span className="text-soft">
                      {s.row.kind === "payout" ? "collected" : "got back"}
                    </span>
                    <span className="mono ml-auto font-bold">
                      <Pies c={s.row.amountC} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ShareCard
            card={marketCard(state, people, marketId)}
            marketId={marketId}
            published={published}
          />
          {state.organiserIds.has(me.id) && <ReopenPanel marketId={market.id} />}
        </section>
      )}

      {/* Criteria Card with Left Ochre Rule */}
      <section className="card border-l-[3px] border-l-sun p-4">
        <p className="eyebrow text-sun-deep!">How it&apos;s decided</p>
        <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed">
          {market.criteria}
        </p>
      </section>

      {/* Creator Resolve Drawer */}
      {isOpen && mine && (
        <div id="resolve" className="scroll-mt-4">
          <ResolvePanel marketId={market.id} />
        </div>
      )}

      {/* Who Called What */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="eyebrow">Who called what</h2>
          <span className="eyebrow">
            {view.participants.length} {view.participants.length === 1 ? "member" : "members"}
          </span>
        </div>
        {view.participants.length === 0 ? (
          <p className="px-4 py-4 text-sm text-soft">{t.betsEmpty}</p>
        ) : (
          <ul className="list">
            {view.participants.map((p) => (
              <li key={p.member.id} className="flex items-center gap-3 px-4 py-2.5">
                <Avatar member={p.member} size={30} />
                <Link
                  href={routes.member(tripId, p.member.id)}
                  className="flex min-h-10 min-w-0 items-center truncate text-sm font-semibold hover:underline"
                >
                  {p.member.id === me.id ? "You" : p.member.name}
                </Link>
                <span className="ml-auto flex shrink-0 items-center gap-2.5">
                  <span className="mono text-sm font-bold">
                    <Pies c={p.stakeC} />
                  </span>
                  <SideChip side={p.side} small />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Table Talk */}
      <section id="talk" className="card scroll-mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h2 className="eyebrow">{t.commentsHeading}</h2>
          <span className="eyebrow">
            {comments.length} {comments.length === 1 ? "note" : "notes"}
          </span>
        </div>
        <div className="p-4">
          <CommentsSection
            comments={comments}
            members={[...people.values()]}
            meId={me.id}
            lingo={lingo}
            onPost={(body, mentions) =>
              append({ t: "comment", id: crypto.randomUUID(), marketId, body, mentions })
            }
          />
        </div>
      </section>

      {activity.length > 0 && (
        <section className="card overflow-hidden">
          <div className="border-b border-line px-4 py-2.5">
            <h2 className="eyebrow">{t.activitySoFarHeading}</h2>
          </div>
          <div className="p-4">
            <ActivityFeed items={activity} lingo={lingo} />
          </div>
        </section>
      )}
    </div>
  );
}

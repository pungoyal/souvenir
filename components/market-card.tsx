"use client";

import Link from "next/link";
import { timeAgo } from "@/lib/format";
import { piesText } from "@/lib/pies";
import { routes } from "@/lib/routes";
import type { MarketView } from "@/lib/views";
import { BetPanel } from "./bet-panel";
import { PoolBar } from "./pool-bar";
import { Verdict } from "./side-chip";
import { useTrip } from "./trip-store";
import { tone } from "./ui";

export function MarketCard({
  view,
  myProfitC,
  compact = false,
}: {
  view: MarketView;
  /** On a resolved card: what the verdict did to the viewer. */
  myProfitC?: number;
  /** On Today: clean triage mode with one CTA instead of inline conviction controls. */
  compact?: boolean;
}) {
  const { tripId, me, lingo, t } = useTrip();
  const { market, creator, participants } = view;
  const href = routes.market(tripId, market.id);
  const open = market.status === "open";
  const mine = market.creatorId === me.id;
  const asker = mine ? "You asked" : `${creator.name} asked`;
  const talk =
    view.commentCount > 0
      ? `${view.commentCount} ${view.commentCount === 1 ? "reply" : "replies"}`
      : null;

  return (
    <article className="card flex flex-col justify-between gap-3.5 p-4 sm:p-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="eyebrow flex min-w-0 items-center gap-1.5 truncate">
            {open && <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-no" />}
            <span className="truncate">
              {open
                ? asker
                : `${mine ? "You" : creator.name} ${market.status === "refunded" ? "voided" : "resolved"}`}{" "}
              · {timeAgo(open ? market.createdAt : (market.resolvedAt ?? market.createdAt))}
              {talk && ` · ${talk}`}
            </span>
          </span>
          {market.status !== "open" && <Verdict status={market.status} />}
        </div>

        <Link
          href={href}
          className="display break-words text-[21px] font-bold leading-snug hover:underline"
        >
          {market.question}
        </Link>

        {(open || view.yesPoolC + view.noPoolC > 0) && (
          <PoolBar
            yesPoolC={view.yesPoolC}
            noPoolC={view.noPoolC}
            participants={participants}
            meId={me.id}
            lingo={lingo}
          />
        )}
      </div>

      <div className="flex flex-col gap-2">
        {open && compact && (
          <Link href={href} className="btn btn-yes h-11 w-full text-sm font-bold">
            {view.mySide ? `Update your ${view.mySide.toUpperCase()} call →` : "Make your call →"}
          </Link>
        )}

        {open && !compact && (
          <BetPanel
            marketId={market.id}
            mySide={view.mySide}
            myStakeC={view.myStakeC}
            detailHref={href}
          />
        )}

        {open && !compact && mine && view.yesPoolC + view.noPoolC > 0 && (
          <Link href={`${href}#resolve`} className="btn btn-line text-sm">
            Yours to resolve →
          </Link>
        )}

        {!open && (
          <div className="flex flex-col gap-2">
            {myProfitC !== undefined && (
              <div className="rounded-xl border border-line bg-well/65 px-3 py-2.5">
                <p className={`mono text-sm font-bold ${tone(myProfitC)}`}>
                  {myProfitC === 0
                    ? t.brokeEven
                    : (myProfitC > 0 ? t.youWon : t.youLost)(piesText(Math.abs(myProfitC)))}
                </p>
                {market.resolutionNote && (
                  <p className="mt-1 line-clamp-2 text-xs text-soft">{market.resolutionNote}</p>
                )}
              </div>
            )}
            <Link href={href} className="btn btn-line text-xs">
              View verdict &amp; share card ↗
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

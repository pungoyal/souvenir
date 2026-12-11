"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { routes } from "@/lib/routes";
import { needsYou } from "@/lib/today";
import { Avatar } from "./avatar";
import { seenMarkets } from "./seen";
import { TripNav } from "./trip-nav";
import { useTrip } from "./trip-store";
import { Chevron, LockIcon, MicIcon } from "./ui";

export function TripHeader({
  tripId,
  place,
  when,
  talkLabel,
}: {
  tripId: string;
  place: string;
  when: string | null;
  talkLabel: string | null;
}) {
  const pathname = usePathname();
  const { state, me, people, seenAt, name, t } = useTrip();
  const [seen] = useState(() => seenMarkets(tripId));
  const waiting = state ? needsYou(state, people, me.id, seenAt, new Date(), seen).length : 0;

  // Street Interpreter runs as a full-bleed outward tool with its own minimal bar and zero tabs.
  const talkRoute = routes.talk(tripId);
  if (pathname === talkRoute || pathname.startsWith(`${talkRoute}/`)) {
    return null;
  }

  return (
    <>
      <header className="mx-auto flex max-w-2xl items-center justify-between gap-2.5 border-b border-line pb-3">
        <Link
          href={routes.allTrips}
          className="flex min-h-11 min-w-0 flex-1 flex-col justify-center"
          title="Your trips"
        >
          <span className="eyebrow flex items-center gap-1.5 truncate">
            <LockIcon size={10} />
            <span className="truncate">
              {place}
              {when ? ` · ${when}` : ""} · Sealed
            </span>
          </span>
          <span className="display mt-0.5 flex items-center gap-1 text-[23px] font-semibold leading-tight">
            <span className="truncate">
              {name === undefined ? "…" : (name ?? t.sealedTripName)}
            </span>
            <Chevron down />
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {talkLabel && (
            <Link
              href={talkRoute}
              aria-label={`Open ${talkLabel} interpreter`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-talk-pill px-3.5 text-xs font-semibold text-on-talk-pill transition-opacity hover:opacity-90"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-talk-dot" />
              <MicIcon size={14} />
              <span className="max-w-[76px] truncate">{talkLabel}</span>
            </Link>
          )}
          <Link
            href={routes.account}
            aria-label="Your account"
            className="shrink-0 rounded-full ring-1 ring-line"
          >
            <Avatar member={me} size={38} />
          </Link>
        </div>
      </header>
      <TripNav tripId={tripId} waiting={waiting} />
    </>
  );
}

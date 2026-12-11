"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { routes } from "@/lib/routes";
import { needsYou } from "@/lib/today";
import { Avatar } from "./avatar";
import { Logo } from "./logo";
import { seenMarkets } from "./seen";
import { TripNav } from "./trip-nav";
import { useTrip } from "./trip-store";
import { Chevron, LockIcon, MicIcon } from "./ui";

export function TripHeader({
  tripId,
  flag,
  destination,
  place,
  when,
  dateRange,
  talkLabel,
  children,
}: {
  tripId: string;
  flag: string;
  destination: string;
  place: string;
  when: string | null;
  dateRange: string | null;
  talkLabel: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { state, ready, sealed, unreadable, me, people, roster, seenAt, name, t } = useTrip();
  const [seen] = useState(() => seenMarkets(tripId));
  const waiting = state ? needsYou(state, people, me.id, seenAt, new Date(), seen).length : 0;
  const openCalls = state
    ? [...state.markets.values()].filter((m) => m.status === "open").length
    : 0;

  // Match <Sealed>'s open predicate so loading, wrong-key, keyless, and domestic /talk stay navigable.
  const talkRoute = routes.talk(tripId);
  const talkOpen =
    talkLabel !== null &&
    (pathname === talkRoute || pathname.startsWith(`${talkRoute}/`)) &&
    Boolean(state) &&
    ready &&
    !(sealed > 0 && unreadable === sealed);
  if (talkOpen) {
    return <div className="mx-auto max-w-2xl">{children}</div>;
  }

  const tripTitle = name === undefined ? "…" : (name ?? t.sealedTripName);
  const subline = [dateRange, when].filter(Boolean).join(" · ") || place;

  return (
    <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-7">
      {/* Desktop persistent left Trip Rail */}
      <aside className="hidden lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-4">
        <div className="flex items-center justify-between px-1">
          <Link href={routes.trips} className="flex items-center gap-2.5">
            <Logo size={26} className="rounded-[22%]" />
            <span className="display text-lg font-bold tracking-tight">Souvenir</span>
          </Link>
          <span className="mono inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-soft">
            <LockIcon size={9} />
            E2E
          </span>
        </div>

        <Link
          href={routes.allTrips}
          className="card block p-3.5 transition-colors hover:border-yes/40"
          title="Switch trip"
        >
          <p className="eyebrow flex items-center gap-1.5 truncate">
            <span aria-hidden className="text-sm leading-none">
              {flag}
            </span>
            <span>{destination}</span>
            <span>·</span>
            <span>Sealed</span>
          </p>
          <p className="display mt-1.5 flex items-center justify-between gap-2 text-lg font-bold leading-tight">
            <span className="truncate">{tripTitle}</span>
            <Chevron down />
          </p>
          <p className="mono mt-1 truncate text-[11px] text-soft">{subline}</p>
        </Link>

        <TripNav
          tripId={tripId}
          waiting={waiting}
          openCalls={openCalls}
          rosterCount={roster.length}
          variant="rail"
        />

        {talkLabel && (
          <Link
            href={talkRoute}
            className="card pulse-sun block p-3.5 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="eyebrow text-no-deep">{talkLabel} interpreter</p>
                <p className="display mt-1 truncate text-sm font-bold">
                  Speak {talkLabel} <span aria-hidden>↗</span>
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-no text-on-no shadow-sm">
                <MicIcon size={16} />
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-soft">Live two-way voice &amp; offline phrases</p>
          </Link>
        )}

        <div className="flex items-center gap-2 border-t border-line pt-3">
          <Link
            href={routes.account}
            className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-surface"
            title="Your account"
          >
            <Avatar member={me} size={30} />
            <span className="truncate text-sm font-semibold">{me.name}</span>
          </Link>
          <Link
            href={routes.allTrips}
            className="mono rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-soft hover:text-ink"
          >
            All trips
          </Link>
        </div>
      </aside>

      {/* Main workspace column */}
      <div className="min-w-0">
        {/* Mobile compact top bar */}
        <header className="mb-4 flex items-center justify-between gap-2.5 border-b border-line pb-3 lg:hidden">
          <Link
            href={routes.allTrips}
            className="flex min-h-11 min-w-0 flex-1 flex-col justify-center"
            title="Your trips"
          >
            <span className="eyebrow flex items-center gap-1.5 truncate">
              <span aria-hidden className="text-xs leading-none">
                {flag}
              </span>
              <span className="truncate">
                {destination}
                {when ? ` · ${when}` : ""} · Sealed
              </span>
            </span>
            <span className="display mt-0.5 flex items-center gap-1 text-[22px] font-bold leading-tight">
              <span className="truncate">{tripTitle}</span>
              <Chevron down />
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            {talkLabel && (
              <Link
                href={talkRoute}
                aria-label={`Open ${talkLabel} interpreter`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-pill px-3.5 text-xs font-semibold text-on-pill shadow-sm transition-opacity hover:opacity-90"
              >
                <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-pill-dot" />
                <MicIcon size={14} />
                <span className="max-w-[96px] truncate">{talkLabel}</span>
              </Link>
            )}
            <Link
              href={routes.account}
              aria-label="Your account"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-line"
            >
              <Avatar member={me} size={36} />
            </Link>
          </div>
        </header>

        {children}

        <TripNav
          tripId={tripId}
          waiting={waiting}
          openCalls={openCalls}
          rosterCount={roster.length}
          variant="dock"
        />
      </div>
    </div>
  );
}

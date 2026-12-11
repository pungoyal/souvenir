"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Trip } from "@/lib/db/schema";
import { fmtDayRange } from "@/lib/format";
import { openName, tripCryptoKey } from "@/lib/keys";
import { routes } from "@/lib/routes";
import { atmosphereOf, flagOf, placeOf, tripClock, tripToday } from "@/lib/trips";
import { useKeyring } from "./keyring";
import { Postmark } from "./postmark";
import { LockIcon } from "./ui";

export interface TripRow {
  trip: Trip;
  role: "organiser" | "member";
  memberCount: number;
}

export function TripsList({ trips, sealedName }: { trips: TripRow[]; sealedName: string }) {
  const { status, keyring } = useKeyring();
  const [names, setNames] = useState<Record<string, string>>({});
  useEffect(() => {
    if (status === "loading") return;
    let cancelled = false;
    (async () => {
      const next: Record<string, string> = {};
      for (const { trip } of trips) {
        if (!trip.nameEnc) continue;
        const key = await tripCryptoKey(keyring, trip.id, trip.keyEpoch);
        if (!key) continue;
        try {
          next[trip.id] = await openName(key, trip.id, trip.nameEnc);
        } catch {
          // A name this key does not open: the trip page will say so.
        }
      }
      if (!cancelled) setNames(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [status, keyring, trips]);

  return (
    <div className="mt-5 flex flex-col gap-5">
      <ul className="grid gap-4 md:grid-cols-2">
        {trips.map(({ trip, role, memberCount }) => {
          const place = placeOf(trip);
          const flag = flagOf(trip);
          const today = tripToday(trip);
          const clock = tripClock(trip, today);
          const range = fmtDayRange(trip.startsOn, trip.endsOn);
          const statusText =
            clock.phase === "before" && clock.toGo !== null
              ? clock.toGo === 1
                ? "Tomorrow"
                : `In ${clock.toGo} days`
              : clock.phase === "during" && clock.day !== null
                ? clock.length
                  ? `Day ${clock.day} of ${clock.length}`
                  : `Day ${clock.day}`
                : clock.phase === "after"
                  ? "Recap ready"
                  : "Open dates";
          return (
            <li key={trip.id}>
              <Link
                href={routes.trip(trip.id)}
                className={`ticket atmo-${atmosphereOf(trip)} block transition-transform hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow flex items-center gap-1.5 text-night-sun!">
                      <span aria-hidden className="text-sm leading-none">
                        {flag}
                      </span>
                      <span>{trip.destination}</span>
                      <span>·</span>
                      <span>{statusText}</span>
                    </p>
                    <p className="display mt-1.5 truncate text-[26px] font-bold leading-tight text-night-ink">
                      {names[trip.id] ?? (status === "loading" ? "…" : sealedName)}
                    </p>
                    <p className="mt-1 truncate text-xs text-night-soft">
                      {place}
                      {range ? ` · ${range}` : ""}
                    </p>
                  </div>
                  <Postmark
                    place={place}
                    year={(trip.startsOn ?? today).slice(0, 4)}
                    top={
                      clock.phase === "after" ? "Home" : clock.phase === "during" ? "Live" : "Soon"
                    }
                    size={64}
                    className="text-night-sun/90"
                  />
                </div>
                <div className="ticket-divider flex items-center justify-between gap-2 px-5 py-3 text-xs text-night-soft">
                  <span className="mono">
                    {memberCount} {memberCount === 1 ? "person" : "people"} · Sealed
                  </span>
                  <span className="mono rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-night-ink">
                    {role === "organiser" ? "Organiser" : "Member"}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="flex items-start gap-2 border-t border-line pt-4 text-xs text-soft">
        <span className="mt-0.5 shrink-0">
          <LockIcon size={13} />
        </span>
        <span>
          Trip keys live in this phone&apos;s keyring and sync via passkey backup. Need a trip on
          another phone? Open it and share a key link.
        </span>
      </p>
    </div>
  );
}

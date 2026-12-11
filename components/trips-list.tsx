"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Trip } from "@/lib/db/schema";
import { fmtDate } from "@/lib/format";
import { openName, tripCryptoKey } from "@/lib/keys";
import { routes } from "@/lib/routes";
import { DESTINATIONS } from "@/lib/talk";
import { tripPhase, tripToday } from "@/lib/trips";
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
      <ul className="grid gap-3">
        {trips.map(({ trip, role, memberCount }) => {
          const there = DESTINATIONS[trip.destination];
          const phase = tripPhase(trip, tripToday(trip));
          const isActive = phase === "during";
          const stampTone =
            phase === "during"
              ? "text-sun-deep"
              : phase === "before"
                ? "text-yes-deep"
                : "text-soft";
          return (
            <li key={trip.id}>
              <Link
                href={routes.trip(trip.id)}
                className={`card flex items-center gap-4 p-4 transition-colors hover:border-ink/50 ${
                  isActive ? "border-sun/60 border-t-2 border-t-sun" : ""
                }`}
              >
                <Postmark
                  place={there?.place ?? trip.destination}
                  year={(trip.startsOn ?? tripToday(trip)).slice(0, 4)}
                  top={phase === "after" ? "Home" : phase === "during" ? "Now" : "Soon"}
                  size={66}
                  className={stampTone}
                />
                <span className="min-w-0 flex-1">
                  <span className="display block truncate text-[22px] font-semibold leading-tight">
                    {names[trip.id] ?? (status === "loading" ? "…" : sealedName)}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-soft">
                    {there?.place ?? trip.destination}
                    {trip.startsOn && ` · ${fmtDate(trip.startsOn)}`}
                    {trip.endsOn && ` – ${fmtDate(trip.endsOn)}`}
                    {phase === "after" && " · Recap ready"}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-soft">
                    <span className="mono">
                      {memberCount} {memberCount === 1 ? "person" : "people"}
                    </span>
                    {role === "organiser" ? (
                      <span className="mono rounded bg-well px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink">
                        Organiser
                      </span>
                    ) : (
                      <span className="mono text-[11px] text-soft">· member</span>
                    )}
                  </span>
                </span>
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

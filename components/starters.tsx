import Link from "next/link";
import { routes } from "@/lib/routes";
import { type StarterDraft, type StarterTrip, starters } from "@/lib/starters";
import { useOpenTrip } from "./trip-store";

/**
 * The questions every trip argues about, one tap from being on the record.
 * Plain links into the new-prediction form with the draft filled in, so the
 * member still reads and owns what they publish.
 */
export function Starters({ tripId, drafts }: { tripId: string; drafts: StarterDraft[] }) {
  const oddTail = drafts.length > 1 && drafts.length % 2 === 1;
  return (
    <ul className="mt-2 grid gap-3 sm:grid-cols-2">
      {drafts.map((d, i) => {
        const spanFull = oddTail && i === drafts.length - 1;
        return (
          <li key={d.key} className={spanFull ? "sm:col-span-2" : undefined}>
            <Link
              href={`${routes.newMarket(tripId)}?q=${encodeURIComponent(d.question)}&c=${encodeURIComponent(d.criteria)}`}
              className={`card group flex h-full gap-3 p-4 transition-colors hover:border-yes/50 ${
                spanFull
                  ? "flex-col sm:flex-row sm:items-center sm:justify-between"
                  : "flex-col justify-between"
              }`}
            >
              <span className="display text-[17px] font-semibold leading-snug">{d.question}</span>
              <span className="mono inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-line bg-well px-3 py-1 text-[11px] font-semibold text-soft transition-colors group-hover:border-yes/40 group-hover:bg-yes-tint group-hover:text-yes-deep">
                + Put on record
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Empty once the trip has predictions of its own, unless `always`. */
export function useStarters(trip: StarterTrip, always = false): StarterDraft[] {
  const { me, roster, state, name } = useOpenTrip();
  if (!always && state.markets.size >= 3) return [];
  const asked = new Set([...state.markets.values()].map((m) => m.question));
  return starters({
    ...trip,
    name: name ?? trip.place,
    members: roster.map((m) => ({ id: m.id, name: m.name })),
    viewerId: me.id,
  }).filter((d) => !asked.has(d.question));
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { TripsList } from "@/components/trips-list";
import { EmptyState } from "@/components/ui";
import { listTrips } from "@/lib/data";
import { lingoOf } from "@/lib/lingo";
import { routes } from "@/lib/routes";
import { requireMember } from "@/lib/session";

export default async function TripsPage({
  searchParams,
}: {
  searchParams: Promise<{ all?: string }>;
}) {
  const me = await requireMember();
  const t = lingoOf(me.lingo);
  const { all } = await searchParams;
  const trips = await listTrips(me.id);
  // One trip is no choice — unless they asked for the list.
  if (trips.length === 1 && all == null) redirect(routes.trip(trips[0].trip.id));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[32px] font-bold leading-tight">{t.tripsTitle}</h1>
          <p className="mt-0.5 text-sm text-soft">{t.tripsSub}</p>
        </div>
        <Link href={routes.newTrip} className="btn btn-no min-h-10 px-4 text-sm font-bold">
          + New trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t.tripsEmptyTitle} sub={t.tripsEmptySub} />
        </div>
      ) : (
        <TripsList trips={trips} sealedName={t.sealedTripName} />
      )}
    </div>
  );
}

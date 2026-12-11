import { RecapPage } from "@/components/recap-page";
import { Sealed } from "@/components/sealed";
import { env } from "@/lib/env";
import { requireTrip } from "@/lib/session";
import { placeOf, tripPhase, tripToday } from "@/lib/trips";

export default async function RecapRoute({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip } = await requireTrip(tripId);
  const today = tripToday(trip);
  const over = tripPhase(trip, today) === "after";
  const place = placeOf(trip);
  const year = (trip.startsOn ?? today).slice(0, 4);
  const eyebrow = `${over ? "The season is over" : "The season so far"} · ${place}`;
  return (
    <Sealed>
      <RecapPage
        eyebrow={eyebrow}
        place={place}
        year={year}
        over={over}
        minResolved={env.RANKED_MIN_RESOLVED}
      />
    </Sealed>
  );
}

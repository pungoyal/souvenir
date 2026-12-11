"use client";

import { TripForm, type TripFormInitial } from "./trip-form";
import { useOpenTrip } from "./trip-store";

export function TripSettings({
  trip,
  sub,
}: {
  trip: Omit<TripFormInitial, "name" | "epoch">;
  sub: string;
}) {
  const { name, epoch, t } = useOpenTrip();
  return (
    <>
      <h1 className="display mt-1 text-[30px] font-semibold leading-tight">
        {name ?? t.sealedTripName}
      </h1>
      <p className="mt-1 text-sm text-soft">{sub}</p>
      <div className="mt-5">
        <TripForm initial={{ ...trip, name: name ?? "", epoch }} />
      </div>
    </>
  );
}

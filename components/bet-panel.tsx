"use client";

import Link from "next/link";
import { useState } from "react";
import type { Side } from "@/lib/engine";
import { fmtPies, stampsWord, toCents } from "@/lib/pies";
import { useTrip } from "./trip-store";
import { useAct } from "./use-act";

const DEFAULT_PIES = 3;

function buildPresets(maxPies: number): { value: number; tag?: string }[] {
  if (maxPies <= 1) return [{ value: 1 }];
  const raw = [1, 3, 5, maxPies];
  const unique = [...new Set(raw.filter((n) => n >= 1 && n <= maxPies))].sort((a, b) => a - b);
  return unique.map((value) => {
    if (value === maxPies && unique.length > 2) return { value, tag: "Max" };
    if (value === 3 && maxPies >= 5) return { value, tag: "Solid" };
    return { value };
  });
}

/** One side per member (lib/replay): once a side is taken this adds to it or switches. */
export function BetPanel({
  marketId,
  mySide,
  myStakeC,
  detailHref,
}: {
  marketId: string;
  mySide: Side | null;
  myStakeC: number;
  /** On a card: show the call that stands and leave changing it to the prediction's page. */
  detailHref?: string;
}) {
  const { t, append, maxStakePies } = useTrip();
  const { pending, error, act } = useAct(t.oops);

  // Infinite bank: the per-prediction exposure cap is the only ceiling.
  const maxPies = Math.floor((toCents(maxStakePies) - myStakeC) / 100);
  const [pies, setPies] = useState(DEFAULT_PIES);
  const clamped = Math.min(Math.max(pies, 1), Math.max(maxPies, 1));
  const presets = buildPresets(maxPies);

  const call = (side: Side) =>
    act(() => append({ t: "call", marketId, side, amountC: toCents(clamped) }));
  const switchSide = () => act(() => append({ t: "switch", marketId }));
  const other: Side = mySide === "yes" ? "no" : "yes";

  const selector = (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">
          {mySide ? "Add stamps" : "Back with stamps"}
          <span className="sr-only">, up to {maxPies}</span>
        </span>
        {maxPies > 1 && (
          <span className="mono text-[11px] text-soft">
            up to {maxPies} {stampsWord(toCents(maxPies))}
          </span>
        )}
      </div>
      <fieldset
        aria-label="Conviction in stamps"
        className="grid gap-1 rounded-[10px] border border-line bg-well p-1"
        style={{ gridTemplateColumns: `repeat(${presets.length}, minmax(0, 1fr))` }}
      >
        {presets.map((p) => {
          const active = clamped === p.value;
          return (
            <button
              key={p.value}
              type="button"
              disabled={pending}
              aria-pressed={active}
              onClick={() => setPies(p.value)}
              className={`mono flex min-h-10 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors disabled:opacity-40 ${
                active
                  ? "bg-talk-pill text-on-talk-pill shadow-xs"
                  : "text-soft hover:bg-surface/60 hover:text-ink"
              }`}
            >
              {active && p.tag && (
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-talk-dot" />
              )}
              <span>
                {p.value}
                {p.tag ? ` · ${p.tag}` : ""}
              </span>
            </button>
          );
        })}
      </fieldset>
    </div>
  );

  const mine = mySide && (
    <div
      className={`flex items-center justify-between gap-2 rounded-[10px] px-3 py-1 text-sm font-semibold ${
        mySide === "yes" ? "bg-yes-tint text-yes-deep" : "bg-no-tint text-no-deep"
      }`}
    >
      <span className="py-1.5">
        Your call:{" "}
        <span className="mono">
          {fmtPies(myStakeC)} {stampsWord(myStakeC)}
        </span>{" "}
        on <span className="uppercase">{mySide}</span>
      </span>
      {detailHref ? (
        <Link href={detailHref} className="flex min-h-10 items-center underline">
          Change
        </Link>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={switchSide}
          className="min-h-10 underline disabled:opacity-40"
        >
          Switch to {other}
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-2.5">
      {mine}
      {mySide && detailHref ? null : maxPies < 1 ? (
        <p className="text-sm text-soft">{t.stakeLimit}</p>
      ) : (
        <>
          {selector}
          {mySide ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => call(mySide)}
              className={`btn h-12 text-sm font-bold ${mySide === "yes" ? "btn-yes" : "btn-no"}`}
            >
              Add {clamped} to {mySide.toUpperCase()}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => call("yes")}
                className="btn btn-yes h-12 text-sm font-bold"
              >
                Stamp YES · {clamped}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => call("no")}
                className="btn btn-no h-12 text-sm font-bold"
              >
                Stamp NO · {clamped}
              </button>
            </div>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-no-deep">
          {error}
        </p>
      )}
      {pending && <p className="text-xs text-soft">{t.recording}</p>}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Side } from "@/lib/engine";
import { useTrip } from "./trip-store";
import { useAct } from "./use-act";

type Outcome = Side | "refunded";

export function ResolvePanel({ marketId }: { marketId: string }) {
  const { t, append } = useTrip();
  const { pending, error, act } = useAct(t.oops);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState("");

  const resolve = () =>
    act(async () => {
      if (!outcome) return;
      const res = await append({ t: "resolve", marketId, outcome, note });
      if (!res.ok) setOutcome(null);
      return res;
    });

  return (
    <div className="rounded-[14px] border border-ink/70 bg-sun-tint p-4">
      <p className="eyebrow text-sun-deep!">Yours to resolve · creator verdict</p>
      <p className="mt-1 text-sm text-soft">{t.resolveSub}</p>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a verdict note (optional) — stays on the record."
        rows={2}
        className="field mt-3 bg-surface"
      />

      {!outcome ? (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => setOutcome("yes")}
              className="btn btn-yes h-12 text-sm font-bold"
            >
              Resolve YES
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setOutcome("no")}
              className="btn btn-no h-12 text-sm font-bold"
            >
              Resolve NO
            </button>
          </div>
          <div className="mt-2.5 text-center">
            <button
              type="button"
              disabled={pending}
              onClick={() => setOutcome("refunded")}
              className="min-h-9 text-xs font-medium text-soft underline hover:text-ink disabled:opacity-40"
            >
              Can&apos;t decide fairly? Void &amp; refund all stamps
            </button>
          </div>
        </>
      ) : (
        <div className="mt-3 rounded-[10px] border border-line bg-surface p-3">
          <p className="text-sm font-semibold text-ink">
            {outcome === "refunded"
              ? "Void this prediction?"
              : `Confirm verdict: ${outcome.toUpperCase()}?`}
          </p>
          <p className="mt-0.5 text-xs text-soft">
            {outcome === "yes"
              ? "The YES side splits the whole pool."
              : outcome === "no"
                ? "The NO side splits the whole pool."
                : t.voidHint}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={resolve}
              className={`btn h-11 flex-1 text-sm font-bold ${
                outcome === "yes" ? "btn-yes" : outcome === "no" ? "btn-no" : "btn-ink"
              }`}
            >
              {pending
                ? "Resolving…"
                : outcome === "refunded"
                  ? "Confirm void"
                  : `Confirm ${outcome.toUpperCase()}`}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setOutcome(null)}
              className="btn btn-line h-11 px-4 text-sm"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-sm font-semibold text-no-deep">{error}</p>}
    </div>
  );
}

"use client";

import type { Person } from "@/lib/views";
import { Avatar } from "./avatar";
import { useTrip } from "./trip-store";
import { useAct } from "./use-act";

type ReactionKind = "upvote" | "watch";

/**
 * Upvote and watch, both feeding the For-you ranking; watching also routes the
 * prediction's activity to the inbox. Once resolved, only un-reacting is left.
 */
export function ReactionBar({
  marketId,
  meId,
  upvoters,
  watchers,
  open,
}: {
  marketId: string;
  meId: string;
  upvoters: Person[];
  watchers: Person[];
  open: boolean;
}) {
  const { t, append } = useTrip();
  const { pending, error, act } = useAct(t.oops);

  const toggle = (kind: ReactionKind, on: boolean) =>
    act(() => append({ t: "react", marketId, kind, on }));

  const button = (kind: ReactionKind, reactors: Person[], label: string, activeLabel: string) => {
    const mine = reactors.some((r) => r.id === meId);
    const count = reactors.length;
    return (
      <span className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={pending || (!open && !mine)}
          onClick={() => toggle(kind, !mine)}
          title={reactors.map((r) => r.name).join(", ")}
          className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold transition-colors disabled:opacity-40 ${
            mine
              ? "border-sun bg-sun-tint text-sun-deep"
              : "border-line bg-surface text-soft hover:bg-well hover:text-ink"
          }`}
        >
          {mine ? activeLabel : label}
          {count > 0 && <span className="mono ml-1.5">{count}</span>}
        </button>
        {count > 0 && (
          <span className="flex -space-x-1.5">
            {reactors.slice(0, 4).map((r) => (
              <span key={r.id} title={r.name} className="rounded-full ring-1 ring-surface">
                <Avatar member={r} size={18} />
              </span>
            ))}
          </span>
        )}
      </span>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {button("upvote", upvoters, "🔥 Upvote", "🔥 Upvoted")}
      {button("watch", watchers, "👀 Watch", "👀 Watching")}
      {error && <p className="text-sm font-semibold text-no-deep">{error}</p>}
    </div>
  );
}

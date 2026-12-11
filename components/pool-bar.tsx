import { lingoOf } from "@/lib/lingo";
import { fmtPies } from "@/lib/pies";
import type { ParticipantPosition } from "@/lib/views";
import { Avatar } from "./avatar";

/** Width is share of committed stamps; no odds or probabilities are calculated for anyone. */
export function PoolBar({
  yesPoolC,
  noPoolC,
  participants = [],
  meId,
  lingo = "english",
}: {
  yesPoolC: number;
  noPoolC: number;
  participants?: ParticipantPosition[];
  meId?: string;
  lingo?: string;
}) {
  const t = lingoOf(lingo);
  const total = yesPoolC + noPoolC;
  if (total === 0) {
    return (
      <div>
        <div className="h-2 rounded-full border border-dashed border-line" />
        <p className="mt-1.5 text-xs text-soft">{t.poolEmpty}</p>
      </div>
    );
  }
  const sideList = (side: "yes" | "no") => participants.filter((p) => p.side === side);
  const yesList = sideList("yes");
  const noList = sideList("no");
  const names = (list: ParticipantPosition[]) =>
    list.map((p) => (p.member.id === meId ? "You" : p.member.name.split(/\s+/)[0])).join(", ");

  return (
    <div>
      <div
        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-well"
        role="img"
        aria-label={`${fmtPies(yesPoolC)} stamps on yes, ${fmtPies(noPoolC)} on no`}
      >
        {yesPoolC > 0 && <div className="pool-fill bg-yes" style={{ flexGrow: yesPoolC }} />}
        {noPoolC > 0 && <div className="pool-fill bg-no" style={{ flexGrow: noPoolC }} />}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs">
        <span className="flex min-w-0 items-center gap-1.5">
          {yesList.length > 0 && (
            <span className="flex shrink-0 -space-x-1.5">
              {yesList.slice(0, 2).map((p) => (
                <span key={p.member.id} className="rounded-full ring-1 ring-surface">
                  <Avatar member={p.member} size={18} />
                </span>
              ))}
            </span>
          )}
          <span className="min-w-0 truncate">
            <span className="mono font-bold text-yes-deep">YES {fmtPies(yesPoolC)}</span>
            {yesList.length > 0 && <span className="text-soft"> · {names(yesList)}</span>}
          </span>
        </span>
        <span className="flex min-w-0 items-center justify-end gap-1.5 text-right">
          <span className="min-w-0 truncate">
            <span className="mono font-bold text-no-deep">NO {fmtPies(noPoolC)}</span>
            {noList.length > 0 && <span className="text-soft"> · {names(noList)}</span>}
          </span>
          {noList.length > 0 && (
            <span className="flex shrink-0 -space-x-1.5">
              {noList.slice(0, 2).map((p) => (
                <span key={p.member.id} className="rounded-full ring-1 ring-surface">
                  <Avatar member={p.member} size={18} />
                </span>
              ))}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

/**
 * The table as text, for the group chat. No link this time — a recap is the
 * trip's own, and the names on it are enough of an invitation.
 */
export function ShareRecap({
  tripName,
  lines,
  verdicts,
}: {
  tripName: string;
  lines: string[];
  verdicts: number;
}) {
  const [done, setDone] = useState<string | null>(null);
  const text = [
    `${tripName} — who could actually predict things`,
    ...lines,
    `${verdicts} verdicts, play-money stamps, all bragging rights. Souvenir`,
  ].join("\n");
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: tripName, text });
        setDone("Shared.");
        return;
      }
      await navigator.clipboard.writeText(text);
      setDone("Copied — paste it in the group.");
    } catch {
      // Cancelled: nothing to say.
    }
  };
  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={share} className="btn btn-sun h-12 text-sm font-bold">
          Copy recap ↗
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-line h-12 text-sm"
        >
          Share on WhatsApp
        </a>
      </div>
      {done && <p className="text-center text-xs text-soft">{done}</p>}
      <p className="mono text-center text-[11px] text-soft">Souvenir · stamps are never money</p>
    </div>
  );
}

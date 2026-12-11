"use client";

import { useEffect, useState } from "react";
import { secretFromFragment, unwrapPreview } from "@/lib/keys";
import { stashSecret } from "./take-key";

export function JoinPreview({ code, sealed }: { code: string; sealed: string | null }) {
  const [preview, setPreview] = useState<{ name: string; questions: string[] } | null>(null);
  useEffect(() => {
    const secret = secretFromFragment(window.location.hash);
    if (!secret) return;
    stashSecret(code);
    if (!sealed) return;
    let cancelled = false;
    // A preview that will not open is no preview.
    unwrapPreview(secret, sealed).then(
      (p) => !cancelled && setPreview(p),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [code, sealed]);
  if (!preview) return null;
  return (
    <div className="mt-2">
      <p className="display text-[28px] font-semibold leading-tight text-ink">{preview.name}</p>
      {preview.questions.length > 0 && (
        <div className="mt-3.5 border-t border-dashed border-line pt-3.5">
          <p className="eyebrow">Open calls waiting</p>
          <ul className="mt-2 space-y-2 text-sm">
            {preview.questions.map((q) => (
              <li key={q} className="flex items-start gap-2">
                <span aria-hidden className="mt-0.5 text-sun">
                  ◆
                </span>
                <span className="display text-base font-medium leading-snug text-ink">{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

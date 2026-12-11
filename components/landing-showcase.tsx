"use client";

import Link from "next/link";
import { useState } from "react";
import { routes } from "@/lib/routes";
import type { Atmosphere } from "@/lib/talk";
import { Postmark } from "./postmark";
import { LockIcon, MicIcon, PlayTriangle } from "./ui";

export interface DemoPass {
  code: string;
  flag: string;
  place: string;
  atmosphere: Atmosphere;
  currencyCode: string;
  currencyLabel: string;
  currencySymbol: string;
  homeSymbol: string;
  greetingNative: string;
  greetingRoman: string | null;
  language: string;
  hello: string;
  langCode: string;
  daysToGo: number;
  dayOf: number;
  tripLength: number;
}

/**
 * Hero split stage with live-switchable destination passes and an interactive multi-device
 * product preview (macOS workspace behind a titanium iPhone frame).
 */
export function LandingHero({ passes, year }: { passes: readonly DemoPass[]; year: string }) {
  const [idx, setIdx] = useState(0);
  const [yesStamps, setYesStamps] = useState(6);
  const [noStamps, setNoStamps] = useState(6);
  const [myPick, setMyPick] = useState<"yes" | "no" | null>(null);
  const pass = passes[idx] ?? passes[0];

  const stamp = (side: "yes" | "no") => {
    if (side === "yes") setYesStamps((n) => Math.min(n + 2, 24));
    else setNoStamps((n) => Math.min(n + 2, 24));
    setMyPick(side);
  };

  return (
    <section className="relative pt-4 pb-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-8 lg:pb-12">
      {/* Left editorial copy + CTAs + destination pass switcher */}
      <div className="flex flex-col lg:col-span-5">
        <p className="eyebrow inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-ink">
          <span aria-hidden className="h-2 w-2 rounded-full bg-up" />
          <span>End-to-end sealed · Zero ads</span>
        </p>

        <h1 className="display mt-5 text-[42px] font-bold leading-[1.01] tracking-tight text-ink sm:text-[54px] lg:text-[58px]">
          The private app for the trip that actually happens.
        </h1>

        <p className="mt-4 max-w-lg text-base leading-relaxed text-soft sm:text-lg">
          Play-money stamps for group calls, multi-currency split bills settled in the fewest
          transfers, and a two-way street interpreter — your trip log sealed end to end on your
          phones.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#start"
            className="btn btn-no h-12 px-6 text-sm font-bold shadow-sm sm:text-base"
          >
            Open a trip →
          </a>
          <Link href={routes.signin} className="btn btn-line h-12 px-5 text-sm sm:text-base">
            Sign in
          </Link>
        </div>

        <div className="mt-8">
          <p className="eyebrow">Preview a boarding pass</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {passes.map((p, i) => {
              const active = i === idx;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-pressed={active}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "border-yes/50 bg-yes-tint text-yes-deep"
                      : "border-line bg-surface text-soft hover:text-ink"
                  }`}
                >
                  <span aria-hidden>{p.flag}</span>
                  <span>{p.place.split("&")[0].trim()}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right layered multi-device live product showcase */}
      <div className="relative mt-10 lg:col-span-7 lg:mt-0">
        {/* Desktop macOS browser workspace frame */}
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-night text-night-ink shadow-2xl">
          {/* Window chrome */}
          <div className="flex items-center justify-between gap-2 border-b border-night-line bg-night-card px-4 py-2.5">
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <span className="mono flex min-w-0 items-center gap-1.5 truncate rounded-md bg-white/6 px-3 py-0.5 text-[10px] text-night-soft">
              <span className="shrink-0">
                <LockIcon size={9} />
              </span>
              <span className="truncate">souvenir.vaari.dev/t/{pass.code.toLowerCase()}-crew</span>
            </span>
            <span className="mono shrink-0 text-[10px] font-semibold uppercase tracking-wider text-night-up">
              Sealed
            </span>
          </div>

          {/* 2-column desktop workspace screenshot preview */}
          <div className="grid gap-4 p-4 sm:grid-cols-[148px_minmax(0,1fr)] sm:p-5">
            {/* Left mini Trip Rail */}
            <div className="hidden flex-col justify-between gap-3 border-r border-night-line pr-4 sm:flex">
              <div className="space-y-2">
                <div className="rounded-xl border border-white/10 bg-night-surface p-2.5">
                  <p className="mono text-[9px] font-semibold uppercase tracking-wider text-night-soft">
                    <span aria-hidden>{pass.flag}</span> {pass.code} · Sealed
                  </p>
                  <p className="display mt-1 truncate text-xs font-bold text-night-ink">
                    {pass.place}
                  </p>
                </div>
                <div className="space-y-1 text-[11px] font-semibold">
                  <div className="flex items-center justify-between rounded-lg bg-yes/20 px-2.5 py-1.5 text-night-yes-soft">
                    <span>Today</span>
                    <span className="mono rounded-full bg-night-no px-1.5 text-[9px] font-bold text-night">
                      2
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-2.5 py-1 text-night-soft">
                    <span>Calls</span>
                    <span className="mono text-[9px]">4</span>
                  </div>
                  <div className="px-2.5 py-1 text-night-soft">Money</div>
                  <div className="flex items-center justify-between px-2.5 py-1 text-night-soft">
                    <span>Group</span>
                    <span className="mono text-[9px]">6</span>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-night-no/30 bg-night-surface p-2.5">
                <p className="mono text-[9px] uppercase tracking-wider text-night-no-soft">
                  {pass.language}
                </p>
                <p className="mt-0.5 flex items-center justify-between text-[11px] font-bold text-night-ink">
                  <span>Speak live</span>
                  <MicIcon size={12} />
                </p>
              </div>
            </div>

            {/* Right desktop canvas with live destination Boarding Pass */}
            <div className="flex min-w-0 flex-col gap-3">
              <div className={`ticket atmo-${pass.atmosphere} transition-all duration-300`}>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="mono flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-night-sun">
                      <span lang={pass.langCode} dir="auto" className="normal-case">
                        {pass.greetingNative}
                      </span>
                      {pass.greetingRoman && <span>· {pass.greetingRoman}</span>}
                    </p>
                    <p className="display mt-1 truncate text-xl font-bold text-night-ink sm:text-2xl">
                      {pass.place}
                    </p>
                    <p className="mono mt-1.5 text-[10px] uppercase tracking-wider text-night-soft">
                      6 in · {pass.currencyLabel} / {pass.homeSymbol}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="text-right">
                      <p className="display text-3xl font-bold leading-none text-night-ink">
                        {pass.daysToGo}
                      </p>
                      <p className="mono text-[9px] uppercase tracking-wider text-night-soft">
                        days
                      </p>
                    </div>
                    <Postmark
                      place={pass.place}
                      year={year}
                      top="Soon"
                      size={50}
                      className="text-night-sun/90"
                    />
                  </div>
                </div>
                <div className="border-t border-dashed border-white/15 px-4 py-2 text-[10px] text-night-soft">
                  <span className="mono">Private table · Keys live only on phones</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:pb-14">
                <div className="rounded-xl border border-white/10 bg-night-surface p-3">
                  <p className="mono text-[9px] uppercase tracking-wider text-night-yes-soft">
                    Stamps standing
                  </p>
                  <p className="mono mt-1 text-base font-bold text-night-up sm:text-lg">
                    +14 stamps
                  </p>
                  <p className="text-[10px] text-night-soft">Meera leads (+18)</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-night-surface p-3">
                  <p className="mono text-[9px] uppercase tracking-wider text-night-up">
                    Money ledger
                  </p>
                  <p className="mono mt-1 text-base font-bold text-night-up sm:text-lg">
                    Owed {pass.homeSymbol}3,210
                  </p>
                  <p className="text-[10px] text-night-soft">3 transfers clear all</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping Titanium iPhone Frame (Interactive!) */}
        <div className="mt-4 sm:ml-auto sm:-mt-16 sm:mr-3 sm:w-[296px] lg:-mt-20 lg:w-[304px]">
          <div className="relative overflow-hidden rounded-[28px] border-[3px] border-white/15 bg-night text-night-ink shadow-2xl">
            <div className="flex justify-center pt-2.5 pb-1.5" aria-hidden>
              <span className="h-3.5 w-20 rounded-full bg-night-card ring-1 ring-white/10" />
            </div>

            <div className="flex flex-col gap-3 px-3.5 pb-4 pt-1">
              {/* Mobile boarding pass mini-header */}
              <div
                className={`rounded-2xl border border-white/12 p-3 atmo-${pass.atmosphere} transition-all duration-300`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="mono font-semibold uppercase tracking-wider text-night-sun">
                    Day {pass.dayOf} of {pass.tripLength} · {pass.code}
                  </span>
                  <span className="mono rounded-full bg-white/10 px-2 py-0.5 text-[9px] text-night-ink">
                    {pass.currencyLabel}
                  </span>
                </div>
                <p className="display mt-1 text-base font-bold leading-tight text-night-ink">
                  <span aria-hidden>{pass.flag}</span> {pass.place}
                </p>
              </div>

              {/* Interactive live prediction call inside the phone */}
              <div className="rounded-2xl border border-white/10 bg-night-card p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="mono flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-night-no-soft">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-night-no" />
                    Live call · try tapping
                  </span>
                  <span className="mono text-[9px] text-night-soft">
                    {yesStamps + noStamps} stamps
                  </span>
                </div>

                <p className="display mt-1.5 text-[15px] font-bold leading-snug text-night-ink">
                  Will Kabir actually make the 6 AM airport van?
                </p>

                <div
                  className="mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-white/10"
                  role="img"
                  aria-label={`${yesStamps} stamps on yes, ${noStamps} stamps on no`}
                >
                  <div className="pool-fill bg-night-yes" style={{ flexGrow: yesStamps }} />
                  <div className="pool-fill bg-night-no" style={{ flexGrow: noStamps }} />
                </div>

                <div className="mono mt-1.5 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-night-yes-soft">YES · {yesStamps}</span>
                  <span className="text-night-no-soft">NO · {noStamps}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => stamp("yes")}
                    className="btn min-h-9 rounded-xl bg-yes px-2 text-xs font-bold text-on-yes hover:bg-yes-press"
                  >
                    Stamp YES +2
                  </button>
                  <button
                    type="button"
                    onClick={() => stamp("no")}
                    className="btn min-h-9 rounded-xl border border-night-no/45 bg-night-no/15 px-2 text-xs font-bold text-night-no-soft hover:bg-night-no/25"
                  >
                    Stamp NO +2
                  </button>
                </div>

                <p
                  aria-live="polite"
                  className="mono mt-2 min-h-4 text-center text-[10px] text-night-up"
                >
                  {myPick ? `Stamped ${myPick.toUpperCase()} · play-money stamps only` : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Interactive Street Interpreter preview card inside the Feature Bento Gallery.
 * Mirrors the real obsidian /talk screen using actual destination speakers from lib/talk.ts.
 */
export function InterpreterPreview({ passes }: { passes: readonly DemoPass[] }) {
  const [idx, setIdx] = useState(0);
  const pass = passes[idx] ?? passes[0];

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-night-line bg-night p-4 text-night-ink">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono text-[10px] font-semibold uppercase tracking-wider text-night-soft">
          Live two-way voice
        </span>
        <div className="flex flex-wrap gap-1.5">
          {passes.slice(0, 3).map((p, i) => (
            <button
              key={p.code}
              type="button"
              onClick={() => setIdx(i)}
              aria-pressed={i === idx}
              className={`mono inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                i === idx
                  ? "bg-night-no text-night"
                  : "bg-white/8 text-night-soft hover:text-night-ink"
              }`}
            >
              <span aria-hidden>{p.flag}</span>
              <span>{p.language}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-night-card p-3">
        <p className="mono text-[10px] uppercase tracking-wider text-night-soft">You (English)</p>
        <p className="mt-0.5 text-sm font-medium text-night-ink">“Hello, how are you?”</p>
      </div>

      <div className="rounded-xl border border-night-no/35 bg-night-surface p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="mono text-[10px] font-semibold uppercase tracking-wider text-night-sun">
              {pass.language}
            </p>
            <p
              lang={pass.langCode}
              dir="auto"
              className="mt-1 break-words text-lg font-bold leading-snug text-night-ink"
            >
              {pass.hello}
            </p>
            {pass.greetingRoman && (
              <p className="mono mt-1 text-[11px] text-night-soft">
                Starts with “{pass.greetingRoman}”
              </p>
            )}
          </div>
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night-no text-night"
          >
            <MicIcon size={14} />
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["Check please", "Less spicy", "No peanuts"].map((label) => (
          <span
            key={label}
            className="mono inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[10px] font-semibold text-night-soft"
          >
            <span className="text-night-no">
              <PlayTriangle size={8} />
            </span>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

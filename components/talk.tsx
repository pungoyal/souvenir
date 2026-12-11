"use client";

// Full-bleed outward street interpreter: tap your side, speak, hold the phone out.
// Always renders in high-contrast nocturnal obsidian so it reads cleanly across a
// dark counter or bright street without exposing trip navigation tabs.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { interpretAction } from "@/app/actions";
import {
  keepPayload,
  MAX_PHRASE_NAME,
  PhraseError,
  type PhraseVoice,
  type SavedPhrase,
  slugify,
  voiceFor,
} from "@/lib/phrases";
import { routes } from "@/lib/routes";
import {
  appendTurn,
  clampUtterance,
  type Gender,
  otherSide,
  type Pair,
  type Particle,
  pickVoice,
  type Side,
  sideOf,
  speakerOf,
  type Turn,
  warning,
  worthSaying,
} from "@/lib/talk";
import { phrasebook as phrasesOf } from "@/lib/views";
import { useOpenTrip } from "./trip-store";
import { MicIcon, PlayTriangle } from "./ui";

/** SpeechRecognition, which is not in every DOM lib and not on every phone. */
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

function recognizer(): (new () => RecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function Talk({
  pair,
  canInterpret,
  serverSpeaks,
}: {
  pair: Pair;
  canInterpret: boolean;
  /** A voice service is configured, for phones with no voice of their own. */
  serverSpeaks: Record<Side, boolean>;
}) {
  const { tripId, me, t, name: tripName, state, append } = useOpenTrip();
  // Organisers can drop anybody's phrase; everyone else only their own.
  const organiser = me.role === "organiser";
  const kept = phrasesOf(state);
  // Who is speaking, for a local language whose polite ending depends on it.
  const [speaking, setSpeaking] = useState<Gender>("male");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [listening, setListening] = useState<Side | null>(null);
  const [partial, setPartial] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [canListen, setCanListen] = useState(false);
  const [naming, setNaming] = useState<Turn | null>(null);
  const [keeping, setKeeping] = useState(false);

  const active = useRef<RecognitionLike | null>(null);
  const primed = useRef(false);
  const nextId = useRef(1);

  // Voices arrive late, and on some devices twice.
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const read = () => setVoices(window.speechSynthesis.getVoices());
    read();
    window.speechSynthesis.addEventListener("voiceschanged", read);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", read);
  }, []);
  useEffect(() => setCanListen(recognizer() !== null), []);
  useEffect(() => () => active.current?.abort(), []);

  const deviceVoice = pickVoice(voices, pair.them.tag, pair.them.voice);
  const note = warning(
    { listen: canListen, speak: deviceVoice !== null || serverSpeaks.them },
    pair.them.language,
  );
  const busy = listening !== null || thinking;
  const latest = turns[turns.length - 1];

  const sideVoice = (side: Side): PhraseVoice => {
    const speaker = speakerOf(pair, side);
    return { tag: speaker.tag, prefer: speaker.voice, side };
  };

  const speak = async (text: string, target: PhraseVoice) => {
    const chosen = pickVoice(voices, target.tag, target.prefer);
    if (chosen) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = chosen.lang;
      utterance.voice = voices.find((v) => v.name === chosen.name) ?? null;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
      return;
    }
    if (!target.side || !serverSpeaks[target.side]) return;
    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, text, side: target.side }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const url = URL.createObjectURL(await response.blob());
      const audio = new Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play().catch(() => URL.revokeObjectURL(url));
    } catch {
      setError("Couldn't say that out loud. Show them the screen.");
    }
  };

  const replay = (turn: Turn) => speak(turn.said, sideVoice(otherSide(turn.side)));

  const put = async (heard: string, pressed: Side) => {
    const utterance = clampUtterance(heard);
    if (!worthSaying(utterance)) {
      setError("Nothing came through. Try that again.");
      return;
    }
    const from = sideOf(utterance, pressed, pair);
    const to = otherSide(from);
    setThinking(true);
    try {
      const result = await interpretAction(tripId, utterance, to, speaking);
      if (!result.ok || !result.said) {
        setError(result.error ?? "That didn't come back.");
        return;
      }
      const turn: Turn = {
        id: nextId.current++,
        side: from,
        heard: utterance,
        said: result.said.text,
        roman: result.said.roman || undefined,
        literal: result.said.literal || undefined,
      };
      setTurns((current) => appendTurn(current, turn));
      await speak(turn.said, sideVoice(to));
    } finally {
      setThinking(false);
    }
  };

  const keep = async (turn: Turn, name: string) => {
    setError(null);
    setKeeping(true);
    try {
      const payload = keepPayload(
        { name, ...turn },
        pair,
        kept.map((p) => p.slug),
      );
      const result = await append(payload);
      if (!result.ok) setError(result.error ?? "That didn't save.");
      else setNaming(null);
    } catch (err) {
      setError(err instanceof PhraseError ? err.message : "That didn't save.");
    } finally {
      setKeeping(false);
    }
  };

  const forget = async (phrase: SavedPhrase) => {
    if (!confirm(`Forget “${phrase.slug}”?`)) return;
    const result = await append({ t: "phrase.drop", id: phrase.id });
    if (!result.ok) setError(result.error ?? "Couldn't forget that one.");
  };

  const press = (side: Side) => {
    setError(null);
    if (listening) {
      active.current?.stop();
      return;
    }
    const Recognition = recognizer();
    if (!Recognition) {
      setError("This phone can't listen. Type it instead.");
      return;
    }
    if (!primed.current && window.speechSynthesis) {
      primed.current = true;
      const silence = new SpeechSynthesisUtterance("");
      silence.volume = 0;
      window.speechSynthesis.speak(silence);
    }

    const rec = new Recognition();
    active.current = rec;
    rec.lang = speakerOf(pair, side).tag;
    rec.continuous = true;
    rec.interimResults = true;
    let heard = "";
    let failure: string | null = null;

    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) heard += text;
        else interim += text;
      }
      setPartial((heard + interim).trim());
    };
    rec.onerror = (event) => {
      if (event.error && event.error !== "no-speech" && event.error !== "aborted") {
        failure =
          event.error === "not-allowed"
            ? "The microphone is blocked. Allow it in the browser, or type instead."
            : "Didn't catch that.";
      }
    };
    rec.onend = () => {
      active.current = null;
      setListening(null);
      setPartial("");
      if (failure) setError(failure);
      else if (heard.trim()) void put(heard, side);
      else setError("Didn't hear anything.");
    };

    setPartial("");
    setListening(side);
    rec.start();
  };

  const send = () => {
    const text = typed;
    setTyped("");
    setError(null);
    void put(text, "us");
  };

  const keepForm = (turn: Turn, className: string) =>
    naming?.id === turn.id && (
      <div className={className}>
        <KeepForm
          busy={keeping}
          onKeep={(name) => keep(turn, name)}
          onCancel={() => setNaming(null)}
        />
      </div>
    );

  const topBar = (
    <header className="flex items-center justify-between gap-3">
      <Link
        href={routes.trip(tripId)}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-night-ink hover:text-sun"
      >
        <span aria-hidden>←</span>
        <span className="display truncate text-lg font-semibold">
          {tripName ?? t.sealedTripName}
        </span>
      </Link>
      {pair.them.particles && (
        <fieldset className="flex rounded-full border border-night-line bg-night-surface p-0.5">
          <legend className="sr-only">You end polite sentences with</legend>
          {(Object.entries(pair.them.particles) as [Gender, Particle][]).map(([who, particle]) => (
            <button
              key={who}
              type="button"
              aria-pressed={speaking === who}
              title={particle.roman}
              onClick={() => setSpeaking(who)}
              className={`min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                speaking === who ? "bg-sun text-on-sun" : "text-night-soft hover:text-night-ink"
              }`}
            >
              <span lang={pair.them.code}>{particle.native}</span>
            </button>
          ))}
        </fieldset>
      )}
    </header>
  );

  const phrasebook = kept.length > 0 && (
    <section
      id="kept"
      className="scroll-mt-4 overflow-hidden rounded-[14px] border border-night-line bg-night-surface"
    >
      <div className="flex items-center justify-between border-b border-night-line px-4 py-2.5">
        <h2 className="eyebrow text-night-soft!">{t.phrasebookHeading}</h2>
        <span className="eyebrow text-night-soft!">{kept.length}</span>
      </div>
      <div className="divide-y divide-night-line">
        {kept.map((phrase) => {
          const voice = voiceFor(phrase, pair);
          return (
            <div key={phrase.id} className="flex items-center">
              <button
                type="button"
                onClick={() => speak(phrase.said, voice)}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-night-line/30"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sun text-on-sun">
                  <PlayTriangle size={12} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="mono block truncate text-xs text-night-soft">
                    {phrase.slug}
                    {voice.side === null && ` · ${phrase.language}`}
                  </span>
                  <span
                    lang={phrase.tag.split("-")[0]}
                    className="block truncate text-base font-semibold text-night-ink"
                  >
                    {phrase.said}
                  </span>
                </span>
              </button>
              {(organiser || phrase.keptBy === me.id) && (
                <button
                  type="button"
                  onClick={() => forget(phrase)}
                  aria-label={`Forget ${phrase.slug}`}
                  className="min-h-11 shrink-0 self-stretch px-3.5 text-xs text-night-soft underline hover:text-night-ink"
                >
                  Forget
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div data-talk-mode className="fixed inset-0 z-30 overflow-y-auto bg-night text-night-ink">
      <div className="mx-auto flex min-h-full max-w-2xl flex-col gap-4 px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]">
        {topBar}

        {!canInterpret ? (
          <div className="space-y-4">
            <div className="rounded-[14px] border border-night-line bg-night-surface p-5 text-sm text-night-soft">
              The interpreter isn&apos;t switched on here yet. Phrases the trip has kept still play.
            </div>
            {phrasebook}
          </div>
        ) : (
          <>
            {/* Giant Outward Display Card — built to hold across a night-market counter */}
            <section
              aria-label={`Their side, in ${pair.them.language}`}
              className="flex flex-col gap-3.5 rounded-[14px] border border-night-line border-t-2 border-t-sun bg-night-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow text-night-soft!">Them · {pair.them.language}</span>
                <span aria-hidden className="h-2 w-2 rounded-full bg-sun" />
              </div>

              {latest ? (
                <Card
                  pair={pair}
                  turn={latest}
                  onReplay={() => replay(latest)}
                  onKeep={() => setNaming(latest)}
                />
              ) : (
                <p className="display py-3 text-2xl font-medium leading-snug text-night-soft">
                  Speak, and it comes out in {pair.them.language}, big enough to hold out across a
                  counter.
                </p>
              )}
              {latest && keepForm(latest, "rounded-[10px] border border-night-line bg-night p-3")}
            </section>

            {/* Dual Oversized One-Thumb Mic Dock */}
            <section aria-label="Voice controls" className="flex flex-col gap-2.5">
              <Mic
                label={
                  listening === "them"
                    ? "Tap when they finish"
                    : `They speak · ${pair.them.language}`
                }
                tone="theirs"
                active={listening === "them"}
                disabled={busy && listening !== "them"}
                onPress={() => press("them")}
              />
              <Mic
                label={
                  listening === "us" ? "Tap when you're done" : `Tap to speak · ${pair.us.language}`
                }
                tone="ours"
                active={listening === "us"}
                disabled={busy && listening !== "us"}
                onPress={() => press("us")}
              />

              {(partial || listening || thinking) && (
                <p className="min-h-5 text-center text-sm text-sun" aria-live="polite">
                  {partial ? (
                    <span className="italic">{partial}</span>
                  ) : listening ? (
                    "Listening…"
                  ) : (
                    "Interpreting…"
                  )}
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-no/40 bg-no-tint px-3 py-2 text-center text-sm font-semibold text-no-deep"
                >
                  {error}
                </p>
              )}

              {/* Dark Carbon Type Fallback */}
              <div className="mt-1 flex gap-2">
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && typed.trim()) send();
                  }}
                  aria-label={`Type it, in ${pair.us.language} or ${pair.them.language}`}
                  placeholder={`Or type it in ${pair.us.language} or ${pair.them.language}…`}
                  className="min-h-11 min-w-0 flex-1 rounded-[10px] border border-night-line bg-night-surface px-3.5 text-sm text-night-ink placeholder:text-night-soft focus:border-sun focus:outline-none"
                />
                <button
                  type="button"
                  onClick={send}
                  disabled={busy || !typed.trim()}
                  className="btn min-h-11 shrink-0 border border-night-line bg-night-surface px-4 text-sm text-night-ink hover:bg-night-line"
                >
                  Say
                </button>
              </div>
              <p className="mono text-[11px] text-night-soft">
                Nothing said here is saved unless you keep it.
              </p>
            </section>

            {note && <p className="text-center text-xs text-night-soft">{note}</p>}

            {phrasebook}

            {turns.length > 1 && (
              <div className="overflow-hidden rounded-[14px] border border-night-line bg-night-surface divide-y divide-night-line">
                {turns
                  .slice(0, -1)
                  .reverse()
                  .map((turn) => (
                    <div key={turn.id}>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => replay(turn)}
                          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              turn.side === "us" ? "bg-night-ink" : "bg-sun"
                            }`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-night-ink">
                              {turn.said}
                            </span>
                            <span className="block truncate text-xs text-night-soft">
                              {turn.heard}
                            </span>
                          </span>
                          <span className="text-night-soft">
                            <PlayTriangle size={10} />
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setNaming(naming?.id === turn.id ? null : turn)}
                          className="min-h-11 shrink-0 self-stretch px-4 text-xs text-sun underline"
                        >
                          Keep
                        </button>
                      </div>
                      {keepForm(turn, "px-4 pb-3")}
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Mic({
  label,
  tone,
  active,
  disabled,
  onPress,
}: {
  label: string;
  tone: "ours" | "theirs";
  active: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-pressed={active}
      className={`btn w-full rounded-[14px] font-semibold disabled:opacity-40 ${
        active
          ? "h-[80px] bg-no text-base text-white"
          : tone === "ours"
            ? "btn-sun h-[80px] text-base font-bold"
            : "h-[64px] border border-night-line bg-night-surface text-sm text-night-ink hover:bg-night-line/60"
      }`}
    >
      {active ? (
        <span aria-hidden className="h-3.5 w-3.5 rounded-xs bg-current" />
      ) : (
        <span className={tone === "theirs" ? "text-sun" : ""}>
          <MicIcon size={20} />
        </span>
      )}
      {label}
    </button>
  );
}

function KeepForm({
  busy,
  onKeep,
  onCancel,
}: {
  busy: boolean;
  onKeep: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const slug = slugify(name);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        // biome-ignore lint/a11y/noAutofocus: the form only exists because it was just asked for.
        autoFocus
        value={name}
        maxLength={MAX_PHRASE_NAME}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && slug && !busy) onKeep(name);
          if (e.key === "Escape") onCancel();
        }}
        placeholder="Call it something — “no peanuts”"
        className="min-h-10 min-w-0 flex-1 rounded-lg border border-night-line bg-night-surface px-3 text-sm text-night-ink placeholder:text-night-soft focus:border-sun focus:outline-none"
      />
      <button
        type="button"
        onClick={() => onKeep(name)}
        disabled={busy || !slug}
        className="btn btn-sun min-h-10 shrink-0 px-3 text-xs font-bold"
      >
        Keep
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="btn min-h-10 shrink-0 border border-night-line px-3 text-xs text-night-soft"
      >
        Cancel
      </button>
      <p className="mono w-full text-[11px] text-night-soft">
        {slug ? `It'll be kept as ${slug}` : " "}
      </p>
    </div>
  );
}

/** The turn being held out to somebody, at the size that survives a night market. */
function Card({
  pair,
  turn,
  onReplay,
  onKeep,
}: {
  pair: Pair;
  turn: Turn;
  onReplay: () => void;
  onKeep: () => void;
}) {
  const outbound = turn.side === "us";
  const target = speakerOf(pair, otherSide(turn.side));
  return (
    <div className="flex flex-col gap-2.5">
      {!outbound && <p className="eyebrow text-sun!">They said</p>}
      <p
        lang={target.code}
        className="break-words text-[34px] font-bold leading-tight text-night-ink"
      >
        {turn.said}
      </p>
      {turn.roman && <p className="mono text-sm text-sun">{turn.roman}</p>}
      <p className="text-xs leading-relaxed text-night-soft">
        {outbound ? `You said “${turn.heard}”` : `In their words: “${turn.heard}”`}
        {turn.literal && outbound && ` · literally: ${turn.literal}`}
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onReplay}
          className="btn min-h-11 rounded-full bg-night-ink px-4 text-sm font-semibold text-night hover:opacity-90"
        >
          <PlayTriangle size={11} /> Say it again
        </button>
        <button
          type="button"
          onClick={onKeep}
          className="btn min-h-11 rounded-full border border-night-line px-4 text-sm font-semibold text-night-ink hover:bg-night-line/60"
        >
          Keep phrase
        </button>
      </div>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { JoinForm } from "@/components/join-form";
import { type DemoPass, InterpreterPreview, LandingHero } from "@/components/landing-showcase";
import { Postmark } from "@/components/postmark";
import { LockIcon } from "@/components/ui";
import { googleConfigured, passkeysConfigured } from "@/lib/auth";
import { routes } from "@/lib/routes";
import { currentMember } from "@/lib/session";
import { CURRENCY_SYMBOL, isCurrency } from "@/lib/split";
import { type Atmosphere, DESTINATION_LIST } from "@/lib/talk";
import { DEFAULT_HOME_CURRENCY } from "@/lib/trips";

const SHOWCASE_ATMOSPHERES: readonly Atmosphere[] = ["tropical", "desert", "twilight", "coastal"];
const DEMO_DAYS = [
  { daysToGo: 17, dayOf: 2, tripLength: 6 },
  { daysToGo: 11, dayOf: 1, tripLength: 5 },
  { daysToGo: 24, dayOf: 3, tripLength: 8 },
  { daysToGo: 9, dayOf: 4, tripLength: 7 },
] as const;

function buildShowcasePasses(): DemoPass[] {
  const homeSymbol = CURRENCY_SYMBOL[DEFAULT_HOME_CURRENCY];
  const passes: DemoPass[] = [];
  for (const [i, atmo] of SHOWCASE_ATMOSPHERES.entries()) {
    const dest =
      DESTINATION_LIST.find((d) => d.atmosphere === atmo && d.them.code !== "en") ??
      DESTINATION_LIST.find((d) => d.atmosphere === atmo);
    if (!dest) continue;
    const sym = isCurrency(dest.currency) ? CURRENCY_SYMBOL[dest.currency] : "";
    const codeUpper = dest.currency.toUpperCase();
    const symTrim = sym.trim();
    passes.push({
      code: dest.code,
      flag: dest.flag,
      place: dest.place,
      atmosphere: dest.atmosphere,
      currencyCode: codeUpper,
      currencyLabel: symTrim && symTrim !== codeUpper ? `${codeUpper} ${symTrim}` : codeUpper,
      currencySymbol: sym,
      homeSymbol,
      greetingNative: dest.them.greeting,
      greetingRoman: dest.them.greetingRoman ?? null,
      language: dest.them.language,
      hello: dest.them.hello,
      langCode: dest.them.code,
      ...DEMO_DAYS[i],
    });
  }
  return passes;
}

// The front door for newcomers; members never see it.
export default async function Landing() {
  const me = await currentMember();
  if (me) redirect(routes.trips);

  const passes = buildShowcasePasses();
  const primary = passes[0];
  const homeSymbol = CURRENCY_SYMBOL[DEFAULT_HOME_CURRENCY];
  const year = String(new Date().getFullYear());

  return (
    <div className="flex flex-col gap-16 pb-8 lg:gap-24">
      <LandingHero passes={passes} year={year} />

      {/* Section 2: 4-Card Product Screenshot Bento Gallery */}
      <section className="flex flex-col gap-6">
        <div className="max-w-2xl">
          <p className="eyebrow">Three things, one sealed table</p>
          <h2 className="display mt-2 text-3xl font-bold leading-[1.06] sm:text-5xl">
            Built for the group chat that actually booked the flights.
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* 01 · CALL IT (7 cols) */}
          <article
            id="calls"
            className="card pulse-yes flex scroll-mt-6 flex-col justify-between p-6 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow text-yes-deep">01 · Call it</p>
                <span className="mono rounded-full border border-line bg-well px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-soft">
                  Play-money stamps · Zero-sum · Never money
                </span>
              </div>
              <h3 className="display mt-2 text-2xl font-bold sm:text-[28px]">
                Turn inside jokes into sealed predictions
              </h3>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-soft">
                Put play-money stamps on who misses the 6 AM van or who orders the spiciest curry.
                Winners split exactly what the other side put in — pure bragging rights, no house.
              </p>
            </div>

            <div className="mt-5 rounded-2xl border border-night-line bg-night p-4 text-night-ink sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="mono text-[10px] font-semibold uppercase tracking-wider text-night-soft">
                  {primary.flag} {primary.place} · Day 2
                </span>
                <span className="mono rounded-full border border-night-up/35 bg-night-up/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-night-up">
                  Open for stamps
                </span>
              </div>

              <p className="display mt-2.5 text-xl font-bold leading-snug text-night-ink sm:text-2xl">
                Will Kabir actually make the 6 AM airport van?
              </p>

              <div
                className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-white/10"
                role="img"
                aria-label="6 stamps on yes, 6 stamps on no"
              >
                <div className="bg-night-yes" style={{ flexGrow: 6 }} />
                <div className="bg-night-no" style={{ flexGrow: 6 }} />
              </div>

              <div className="mono mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-bold">
                <span className="text-night-yes-soft">YES · 6 stamps · Kabir, Dev</span>
                <span className="text-night-no-soft">NO · 6 stamps · Meera, Rohan</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="flex min-h-10 items-center justify-center rounded-xl bg-yes text-xs font-bold text-on-yes">
                  Stamp YES · 3
                </div>
                <div className="flex min-h-10 items-center justify-center rounded-xl border border-night-no/45 bg-night-no/15 text-xs font-bold text-night-no-soft">
                  Stamp NO · 3
                </div>
              </div>
            </div>
          </article>

          {/* 02 · SPLIT IT (5 cols) */}
          <article
            id="split"
            className="card pulse-up flex scroll-mt-6 flex-col justify-between p-6 lg:col-span-5"
          >
            <div>
              <p className="eyebrow text-up">02 · Split it</p>
              <h3 className="display mt-2 text-2xl font-bold sm:text-[28px]">
                Multi-currency, one clean settle
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-soft">
                Log bills in the currency you spend there. Souvenir collapses the group&apos;s whole
                web into the fewest home-currency transfers, with transparent FX.
              </p>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-night-line bg-night text-night-ink">
              <ul className="divide-y divide-night-line">
                <li className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">Night market dinner</p>
                    <p className="mono text-[11px] text-night-soft">
                      Meera paid · split 4 ways ({homeSymbol}800 each)
                    </p>
                  </div>
                  <span className="mono shrink-0 text-sm font-bold">{homeSymbol}3,200</span>
                </li>
                <li className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">Airport van &amp; tolls</p>
                    <p className="mono text-[11px] text-night-soft">
                      Meera paid · split 4 ways ({homeSymbol}270 each)
                    </p>
                  </div>
                  <span className="mono shrink-0 text-sm font-bold">{homeSymbol}1,080</span>
                </li>
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-night-line bg-night-surface px-4 py-3">
                <span className="mono text-[10px] font-semibold uppercase tracking-wider text-night-soft">
                  Fewest transfers
                </span>
                <span className="mono rounded-full border border-night-up/40 bg-night-up/15 px-3 py-1 text-xs font-bold text-night-up">
                  Kabir pays Meera {homeSymbol}1,070
                </span>
              </div>
            </div>
          </article>

          {/* 03 · SAY IT (5 cols) */}
          <article
            id="interpreter"
            className="card pulse-sun flex scroll-mt-6 flex-col justify-between p-6 lg:col-span-5"
          >
            <div>
              <p className="eyebrow text-no-deep">03 · Say it</p>
              <h3 className="display mt-2 text-2xl font-bold sm:text-[28px]">
                Two-way street interpreter
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-soft">
                Tap your side, speak, and hold the screen across the counter. Nothing is stored —
                unless you tap to save a phrase for the whole crew.
              </p>
            </div>

            <InterpreterPreview passes={passes} />
          </article>

          {/* 04 · KEEP THE LORE (7 cols) */}
          <article className="card flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <p className="eyebrow">04 · Keep the lore</p>
              <h3 className="display mt-2 text-2xl font-bold sm:text-[28px]">
                Verdict receipts &amp; Season Recap
              </h3>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-soft">
                Every resolved call mints a die-cut receipt card ready for the group chat. When the
                trip ends, the season recap sums up the table, rivalries, and biggest swings.
              </p>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              {/* Mini Verdict Receipt Ticket */}
              <div className="ticket atmo-desert flex flex-col justify-between">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="mono inline-flex -rotate-3 rounded border border-night-no bg-night-card px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-night-no-soft">
                      Resolved NO
                    </span>
                    <Postmark
                      place={primary.place}
                      year={year}
                      top="Stamped"
                      size={44}
                      className="text-night-sun/90"
                    />
                  </div>
                  <p className="display mt-2 text-base font-bold leading-snug text-night-ink">
                    Kabir missed the 6 AM van by 42 minutes.
                  </p>
                </div>
                <div className="ticket-divider flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <span className="mono font-bold text-night-up">Meera +4 · Rohan +2</span>
                  <span className="mono text-night-no-soft">Kabir -4 · Dev -2</span>
                </div>
              </div>

              {/* Mini Season Recap Card */}
              <div className="ticket atmo-twilight flex flex-col justify-between p-4">
                <div>
                  <p className="mono text-[10px] font-semibold uppercase tracking-wider text-night-sun">
                    Season recap
                  </p>
                  <p className="display mt-1.5 text-2xl font-bold text-night-ink">Meera Kapoor</p>
                  <p className="mono mt-1 text-xs font-semibold text-night-up">
                    +18 stamps · 6–1 record
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/12 pt-3 text-[11px]">
                  <div>
                    <p className="mono text-[9px] uppercase tracking-wider text-night-soft">
                      Verdicts
                    </p>
                    <p className="mono font-bold text-night-ink">18 sealed</p>
                  </div>
                  <div>
                    <p className="mono text-[9px] uppercase tracking-wider text-night-soft">
                      Top rivalry
                    </p>
                    <p className="mono font-bold text-night-ink">Meera 4–1 Kabir</p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Section 3: Zero-Knowledge Security Architecture & 21-Country Strip */}
      <section id="vault" className="scroll-mt-6">
        <div className="ticket atmo-twilight p-6 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-night-sun">Sealed on your phones · Stamps ≠ Money</p>
            <h2 className="display mt-2 text-3xl font-bold leading-tight text-night-ink sm:text-5xl">
              Zero-knowledge by architecture.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-night-soft sm:text-base">
              Every call, comment, bill, and saved phrase is encrypted on your phone before it
              leaves. Your trip key travels in link{" "}
              <code className="mono rounded bg-white/10 px-1.5 py-0.5 text-xs text-night-ink">
                #fragments
              </code>{" "}
              and backs up wrapped under your passkey — never readable by our server.
            </p>
          </div>

          {/* 3-Node E2EE Flow */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <VaultNode
              step="01"
              title="Your Phone"
              badge="AES-GCM sealed"
              body="Seals every prediction, bill, and reaction locally under the trip key before posting."
            />
            <VaultNode
              step="02"
              title="Souvenir Relay"
              badge="Zero plaintext"
              body="Orders sealed envelopes in the trip log. Cannot read a single question, amount, or verdict."
            />
            <VaultNode
              step="03"
              title="Friend's Phone"
              badge="Key in #fragment"
              body="Link fragment never reaches the server. Passkey PRF backup syncs keys across your devices."
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-xs text-night-soft">
            <p className="flex items-center gap-2">
              <LockIcon size={13} />
              <span>
                Stamps are play-money points only — no buy-in, no cash-out, no prizes. Real money
                lives only in the separate bill ledger. 18+.
              </span>
            </p>
            <Link
              href={routes.privacy}
              className="mono shrink-0 font-semibold text-night-sun hover:underline"
            >
              Read the plain-words promise →
            </Link>
          </div>
        </div>

        {/* Destinations ready out of the box (derived directly from lib/talk.ts) */}
        <div className="card mt-5 p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="eyebrow">{DESTINATION_LIST.length} destinations ready out of the box</p>
            <span className="mono text-[11px] text-soft">
              Auto-configures local timezone, currency pair &amp; voice interpreter
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {DESTINATION_LIST.map((d) => (
              <li
                key={d.code}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-well/65 px-3 py-1 text-xs font-medium text-ink"
              >
                <span aria-hidden>{d.flag}</span>
                <span>{d.place}</span>
                <span className="mono text-[10px] text-soft">{d.currency.toUpperCase()}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 4: Ready for Boarding — Organiser Passkey Conversion Split */}
      <section
        id="start"
        className="grid scroll-mt-6 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10"
      >
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div>
            <p className="eyebrow text-no-deep">Ready for boarding</p>
            <h2 className="display mt-2 text-3xl font-bold leading-[1.05] sm:text-5xl">
              Open your trip table in 30 seconds.
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-soft">
              No app-store friction for your friends. Make one passkey with Face ID or fingerprint,
              name the trip, and drop one sealed invite link into the group chat.
            </p>
          </div>

          <ul className="grid gap-2.5 text-sm font-medium text-ink sm:grid-cols-2">
            {[
              "End-to-end encrypted on your devices",
              "Play-money stamps only — never real money",
              "Multi-currency split bills with transparent FX",
              "Free forever · works in any browser",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden
                  className="mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-up-tint text-xs font-bold text-up"
                >
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <ol className="grid gap-3 pt-2 sm:grid-cols-3">
            <Step n="01" title="Open a trip">
              Pick the destination — timezone, currencies, and interpreter configure automatically.
            </Step>
            <Step n="02" title="Drop one link">
              Friends tap it, pick a name, and join with a passkey. No email needed.
            </Step>
            <Step n="03" title="Keep the lore">
              Every call and bill stays sealed on your phones all the way through the final recap.
            </Step>
          </ol>
        </div>

        <div className="card p-6 sm:p-7 lg:col-span-5">
          <p className="eyebrow">Organiser passkey</p>
          <h3 className="display mt-1 text-3xl font-bold">Start your trip</h3>
          <p className="mt-1.5 text-sm text-soft">
            Your device creates a passkey and keeps it. Friends join with one tap on your link.
          </p>
          {passkeysConfigured ? (
            <JoinForm />
          ) : (
            <p className="mt-4 text-sm text-no-deep">Passkeys aren&apos;t set up here.</p>
          )}
          {googleConfigured && (
            <p className="mt-4 text-center text-xs text-soft">
              Rather use Google?{" "}
              <Link href={routes.signin} className="text-link hover:underline">
                Sign in that way
              </Link>
              .
            </p>
          )}
          <p className="mt-4 text-center text-xs text-soft">
            <Link href={routes.terms} className="hover:underline">
              Terms
            </Link>{" "}
            ·{" "}
            <Link href={routes.privacy} className="hover:underline">
              Privacy
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function VaultNode({
  step,
  title,
  badge,
  body,
}: {
  step: string;
  title: string;
  badge: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-white/12 bg-night-card/85 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="mono text-xs font-bold text-night-sun">{step}</span>
        <span className="mono rounded-full border border-night-up/35 bg-night-up/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-night-up">
          {badge}
        </span>
      </div>
      <h3 className="display mt-3 text-xl font-bold text-night-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-night-soft">{body}</p>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="card p-4">
      <p className="mono text-xs font-bold text-yes-deep">{n}</p>
      <p className="display mt-1 text-base font-bold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-soft">{children}</p>
    </li>
  );
}

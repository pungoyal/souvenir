import Link from "next/link";
import { redirect } from "next/navigation";
import { JoinForm } from "@/components/join-form";
import { Postmark } from "@/components/postmark";
import { googleConfigured, passkeysConfigured } from "@/lib/auth";
import { routes } from "@/lib/routes";
import { currentMember } from "@/lib/session";

// The front door for newcomers; members never see it.
export default async function Landing() {
  const me = await currentMember();
  if (me) redirect(routes.trips);

  return (
    <div className="mx-auto max-w-5xl">
      <section className="ticket atmo-twilight mt-1">
        <div className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow text-night-sun!">For a friend group going somewhere</p>
            <Postmark
              place="Wherever"
              year={String(new Date().getFullYear())}
              top="Go"
              size={76}
              className="text-night-sun/90"
            />
          </div>
          <h1 className="display mt-2 text-[40px] font-bold leading-[1.02] text-night-ink sm:text-6xl">
            One private app
            <br />
            for the whole trip.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-night-soft sm:text-lg">
            Put the group&apos;s banter on the record with play-money stamps, split bills across
            currencies, and talk to locals — sealed end to end on your phones.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#start"
              className="btn btn-no h-12 px-6 text-sm font-bold sm:h-13 sm:text-base"
            >
              Open a trip →
            </a>
            <Link
              href={routes.signin}
              className="btn h-12 border border-white/20 bg-white/10 px-6 text-sm font-semibold text-night-ink hover:bg-white/15 sm:h-13 sm:text-base"
            >
              Sign in
            </Link>
          </div>
        </div>
        <div className="ticket-divider flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 sm:px-10">
          <span className="eyebrow text-night-soft!">
            Free · works in any browser · no email needed to join
          </span>
          <span className="mono text-[11px] font-semibold uppercase tracking-wider text-night-up">
            End-to-end sealed
          </span>
        </div>
      </section>

      <section className="mt-10">
        <p className="eyebrow">Three things, one table</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Pillar
            tone="pulse-yes"
            dot="bg-yes"
            title="Call it"
            body="Turn 'are you actually coming' into a yes-or-no call backed by stamps. Winners split exactly what the other side put in — no house, pure zero-sum."
          />
          <Pillar
            tone="pulse-up"
            dot="bg-up"
            title="Split it"
            body="Log bills in the currency you're spending there. Settle up at home in the fewest transfers, with transparent FX."
          />
          <Pillar
            tone="pulse-sun"
            dot="bg-no"
            title="Say it"
            body="Tap your side, speak, hold the phone out across the counter. Keep the phrases that worked for the whole group."
          />
        </div>
      </section>

      <section className="mt-10">
        <p className="eyebrow">How a trip runs</p>
        <ol className="mt-3 grid gap-4 sm:grid-cols-3">
          <Step n="01" title="Open a trip">
            Name it and say where you&apos;re headed. That sets the interpreter&apos;s language and
            the two currencies automatically.
          </Step>
          <Step n="02" title="Drop one link in the chat">
            Friends tap it, pick a name, and join with a passkey. The link carries the trip&apos;s
            key, so only the group can open it.
          </Step>
          <Step n="03" title="Keep the lore">
            Every verdict stamps onto the record. When you&apos;re home, the season recap sums up
            the table, rivalries, and biggest swings.
          </Step>
        </ol>
      </section>

      <div className="mt-10 grid gap-5 lg:grid-cols-12 lg:items-start">
        <section className="ticket atmo-tropical p-6 sm:p-7 lg:col-span-7">
          <p className="eyebrow text-night-sun!">Sealed by design · Stamps ≠ Money</p>
          <h2 className="display mt-1.5 text-3xl font-bold leading-tight">
            Your trip stays between you.
          </h2>
          <div className="mt-4 grid gap-4 text-sm leading-relaxed text-night-soft">
            <p>
              Every call, comment, bill and verdict is encrypted on your phone before it leaves,
              under a key our server never holds. Keys travel only through invite links and synced
              passkey backups.{" "}
              <Link href={routes.privacy} className="text-night-sun hover:underline">
                Read the plain-words promise →
              </Link>
            </p>
            <p>
              Stamps are pure play-money points — never bought, sold, or cashed out. Everyone starts
              at zero; winners split what losers put up. Real money appears only in the separate
              bill ledger. For adults, 18 and over.
            </p>
          </div>
        </section>

        <section id="start" className="card p-6 lg:col-span-5">
          <p className="eyebrow">Start in 30 seconds</p>
          <p className="display mt-1 text-3xl font-bold">You&apos;re the organiser</p>
          <p className="mt-1.5 text-sm text-soft">
            Make a passkey — Face ID, fingerprint, or your phone — and open the first trip. Your
            friends need nothing but the link.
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
        </section>
      </div>
    </div>
  );
}

function Pillar({
  tone,
  dot,
  title,
  body,
}: {
  tone: string;
  dot: string;
  title: string;
  body: string;
}) {
  return (
    <div className={`card ${tone} p-5`}>
      <div className="flex items-center gap-2">
        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
        <p className="display text-2xl font-bold">{title}</p>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-soft">{body}</p>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="card p-5">
      <p className="mono text-xs font-bold text-yes-deep">{n}</p>
      <p className="display mt-1.5 text-xl font-bold">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-soft">{children}</p>
    </li>
  );
}

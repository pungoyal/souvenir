# Souvenir

**The private app for the trip that actually happens.** — [souvenir.vaari.dev](https://souvenir.vaari.dev)

A friend group opens a **trip**, drops one link in the group chat, and puts its
arguments on the record as zero-sum, play-money predictions about the trip
itself — who books by Friday, who's last to the airport, who haggles the taxi
down. Multi-currency split bills and a two-way street interpreter sit beside the
game, all **end-to-end sealed** on members' phones.

---

## What's inside

- **Today** (`/t/[id]`): destination-atmospheric boarding pass (countdown or
  `DAY N`, die-cut ticket stub, crew avatars), a live **Needs you** triage queue
  (calls waiting on you, predictions yours to resolve, `@mentions`), phase-aware
  starter prompts, and solo-setup or active-trip Bento pulse cards.
- **Calls** (`/t/[id]/calls`): binary predictions backed by virtual **stamps**
  up to the trip's per-call cap. Infinite bank, zero-sum settlement (largest-
  remainder rounding; voids and no-winner calls refund every call), no odds
  displayed. Resolved calls mint a shareable die-cut **verdict card**
  (`/card/[id]`) with a WhatsApp-ready OG image.
- **Money** (`/t/[id]/bills`): a sealed multi-currency bill ledger (destination
  and home currency, or single-currency for domestic trips). Collapses debts
  into the fewest home-currency transfers using the day's public FX rate plus a
  5% forex surcharge (`lib/fx.ts`), falling back to per-currency settlement if
  no rate is reachable. A ledger of what members record — never a payment rail.
- **Group & Recap** (`/t/[id]/members`, `/t/[id]/recap`): ranked leaderboard
  (members with `< RANKED_MIN_RESOLVED` verdicts calibrate below a divider),
  season recap (table, rivalries, biggest swings), and transparent invite,
  key-link, and recovery controls.
- **Talk** (`/t/[id]/talk`): a full-screen obsidian two-way street interpreter
  for talking to locals on one phone. Turns live only in the browser tab and
  are never stored; phrases a member explicitly taps to keep land in the
  trip's sealed phrasebook for offline/on-device replay.

## Design & layout

Built as a tactile **Flighty × Apple Wallet** workspace in both Light and Dark
themes:

- **Desktop (`lg:`)**: persistent left Trip Rail (trip passport switcher,
  vertical 4-tab nav with live badges, dedicated Street Interpreter dock,
  account switcher) beside a `max-w-6xl` Bento canvas.
- **Mobile (`< lg`)**: compact destination header with interpreter pill and a
  floating frosted-glass bottom pill dock.
- **Destination atmospheres**: every destination in `lib/talk.ts`
  (`DESTINATIONS`) declares one of five lighting presets (`desert`, `tropical`,
  `twilight`, `alpine`, `coastal`), driving boarding passes and the public
  landing showcase with zero hardcoded countries in components.
- **Tokens**: all semantic colours, specular elevations, and typography
  (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) live in
  `app/globals.css`.

## End-to-end encryption

Full specification: [`docs/private-trips.md`](docs/private-trips.md).

- **Sealed event log**: predictions, calls, verdicts, comments, reactions,
  bills, and kept phrases are encrypted on the phone (AES-256-GCM,
  `lib/crypto.ts`) under the trip key before posting to `events`. The trip name
  is sealed separately in `trips.name_enc`. The server validates seat, epoch,
  size, and envelope shape (`appendEvent`), orders rows, and never reads
  plaintext. Every phone replays the log (`lib/replay.ts`) and derives views
  locally (`lib/views.ts`).
- **Key movement**: keys are generated on the creator's phone, stored in
  IndexedDB (`components/keyring.tsx`), and move only through URL `#fragments`
  on invite and 30-minute key links (`/k/[code]`), which browsers never send to
  the server.
- **Passkey PRF backup**: PRF-capable passkeys derive a deterministic secret on
  synced devices to store and restore an encrypted keyring backup in
  `keyring_wraps` — opaque to the server.
- **Rotation on departure**: removing or losing a seat marks `key_stale_since`;
  an organiser rotates the trip key wrapped to each remaining seat's log-
  announced public key (`member.hello`).
- **Readable on purpose**: trip metadata (destination, dates, currencies, cap),
  roster and roles, event timestamps/sizes, and any verdict card a member
  explicitly publishes to `/card/[id]` (removable by any trip member).

## Destinations, currencies & lingo

- **21 destinations** live solely in `DESTINATIONS` (`lib/talk.ts`): country
  flag, place name, local language/BCP-47 tag/script/voice preference (plus
  gendered polite particles where applicable, e.g. Thai ครับ/ค่ะ), currency
  (`lib/split.ts`), IANA timezone (`tripToday` runs the trip clock on local
  time), and boarding-pass `atmosphere`.
- **11 lingos** live in [`lingo.yaml`](lingo.yaml) (`english` is canonical;
  `pnpm lingo:gen` enforces exact key parity at dev/build time). Lingos flavour
  the UI for a member; destination languages interpret for locals.

## Guardrails & vocabulary

- **Stamps ≠ Money**: virtual stamps have no purchase, cash-out, or prize, and
  are never linked to real money or bills. This keeps Souvenir an online social
  game under India's PROGA 2025.
- **UI vocabulary**: _prediction, call, resolve, pool, stamp, points_ — never
  _bet, wager, stake (as money), odds, payout, cash_. Code and schema keep
  `market`, `stake`, `settle*`, `amountC`.
- **Tests are the spec**: every pure module under `lib/` has a colocated
  `*.test.ts` (430 tests across 27 files). `pnpm test` runs pure logic only; no
  UI/component tests by design.

## Stack

Next.js 16 (App Router, server actions) · React 19 · TypeScript 7 · Tailwind
CSS 4 · Postgres 19 · Drizzle ORM · dependency-free WebAuthn passkeys
(`node:crypto`) + optional Google OAuth · pino JSON logging · Biome · Vitest ·
pnpm 12 · Docker. Optional Anthropic-compatible LLM endpoint (draft polish +
live interpreting) and MiniMax `/v1/t2a_v2` (server speech fallback).

## Local development

```sh
cp .env.example .env          # set AUTH_SECRET at minimum
docker compose up -d db       # Postgres on 127.0.0.1:5566
pnpm install
pnpm db:migrate
pnpm seed                     # optional demo data
pnpm dev                      # http://localhost:3000
```

- `AUTH_DEV_LOGIN=true` enables passwordless dev login (any email) — **never
  set in production**.
- **Full stack in Docker**: `docker compose up -d --build` runs `db` →
  one-shot `migrate` → `app` on `http://127.0.0.1:3004` (set `AUTH_URL` to
  match, as passkeys bind to its origin). `docker-compose.override.yml`
  publishes local ports and is never deployed.
- **Testing `/talk` from a phone**: browsers require a secure context for the
  microphone. Run `pnpm dev:https` (self-signed TLS on `0.0.0.0:3000`) and set
  `AUTH_URL=https://<your-lan-ip>:3000` (use dev login; WebAuthn disallows IP
  RP IDs).

## Configuration

Every environment variable is Zod-validated in [`lib/env.ts`](lib/env.ts) and
documented in [`.env.example`](.env.example).

| Variable                                                  | Purpose                                                                                           |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                            | Postgres connection string (dev default matches compose)                                          |
| `AUTH_SECRET`                                             | Cookie signing secret (minimum 16 chars; generate with `openssl rand -base64 32`)                 |
| `AUTH_URL`                                                | Public base URL; passkey RP ID and Google OAuth redirect derive from it                           |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`                   | Optional Google OAuth (`{AUTH_URL}/api/auth/callback/google`)                                     |
| `RANKED_MIN_RESOLVED`                                     | Verdicts needed to appear ranked on the leaderboard (default `5`)                                 |
| `CONTACT_EMAIL`                                           | Shown on `/privacy` for grievances and build-verification requests                                |
| `LOG_LEVEL`                                               | Pino log level (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`)                     |
| `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`              | Optional Anthropic-compatible endpoint for draft polish and `/talk` interpreting                  |
| `SPEECH_BASE_URL` / `SPEECH_API_KEY`                      | Optional MiniMax `/v1/t2a_v2` voice fallback when a device has no local TTS voice                 |
| `SPEECH_VOICES` / `SPEECH_VOICE_US` / `SPEECH_VOICE_THEM` | Per-language voice map (`th=…,hi=…`) and side fallbacks; verified with `pnpm speech:check`        |
| `FX_BASE_URL`                                             | Public exchange-rate endpoint for home-currency settlement (cached 1h; defaults to public mirror) |

## Quality gates & logs

- **Gates**: `pnpm format` · `pnpm lint` · `pnpm tsc --noEmit` · `pnpm test`.
  `.githooks/pre-commit` runs Biome, TypeScript, and Vitest automatically.
- **Logs**: structured pino JSON lines on stdout stamped with the build's short
  `GIT_SHA`. Never logs emails, link codes, keys, cookies, or sealed trip
  content. Client errors report via `reportClientErrorAction` with code
  segments masked (`lib/report.ts`).

## Deployment & build verification

Pushing to `main` runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
verifies lint/types/tests, builds and Sigstore-attests one `arm64` image to
GHCR with `GIT_SHA` baked in (`lib/build.ts`, shown in the footer and
`/privacy`), copies `docker-compose.yml` + a rendered `.env` from the
`oracle-cloud` GitHub environment, and runs `docker compose up -d --wait app`.

Verify any attested build:

```sh
gh attestation verify oci://ghcr.io/pungoyal/souvenir:<sha> --owner pungoyal
```

Operational console scripts (run in `DEPLOY_DIR`):

```sh
docker compose run --rm migrate node scripts/stats.ts
docker compose run --rm migrate node scripts/recovery-link.ts "<member>"
docker compose run --rm -v "$PWD/clips:/app/clips" migrate node scripts/speech-check.ts
```

Follow [`docs/launch/deploy-checklist.md`](docs/launch/deploy-checklist.md) for
migrations and environment changes.

## Documents

- [`AGENTS.md`](AGENTS.md) — codebase architecture, invariants, and rules.
- [`docs/private-trips.md`](docs/private-trips.md) — end-to-end encryption specification.
- [`docs/launch/deploy-checklist.md`](docs/launch/deploy-checklist.md) — release and domain checklist.
- [`docs/gtm.md`](docs/gtm.md), [`docs/launch/`](docs/launch/), [`docs/research/`](docs/research/) — go-to-market strategy and research.
- [`docs/ideas.md`](docs/ideas.md) — future ideas shelf.

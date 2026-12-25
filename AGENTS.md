# Souvenir

Multi-tenant trip app: friend groups join a trip by link to play a zero-sum play-money prediction game, split bills, and use a two-way voice interpreter. Built with Next.js 16 (App Router + Server Actions), Postgres + Drizzle (`lib/db/schema.ts`), and dependency-free passkeys + Google OAuth (`lib/auth.ts`).

## Commands

- `pnpm dev` — local dev server (requires `docker compose up -d db` and `.env`).
- `pnpm dev:https` — dev server on `0.0.0.0` with self-signed TLS (required to test `/talk` microphone from a phone over LAN).
- `pnpm test` — Vitest unit tests (`lib/*.test.ts`). **Pure logic only — never add UI/component/page tests.** Read and update a module's test alongside code changes.
- `pnpm lint` / `pnpm format` — Biome check / autofix (2-space, 100 cols, double quotes).
- `pnpm tsc --noEmit` — TypeScript check.
- `pnpm db:generate` / `pnpm db:migrate` — generate/apply Drizzle migrations after editing `lib/db/schema.ts` (forward-only; compose `migrate` also applies them).
- `pnpm lingo:gen` — compiles `lingo.yaml` → `lib/lingo.data.ts` (`dev`, `build`, and `postinstall` run it automatically).
- `pnpm speech:check` — verifies MiniMax TTS (`SPEECH_*`) against every configured language (prod: manual `.github/workflows/speech-check.yml`).
- `pnpm recovery:link "<name or id>"` — console seat-only recovery link when no organiser can sign in (requires `DATABASE_URL`).
- `pnpm seed` / `pnpm stats` — dev seed data (prints rekey links) / DB-derived growth metrics.

Git hooks (`.githooks/pre-commit`, wired by `prepare`): Biome on staged files, `tsc --noEmit`, and `vitest run`.

## Architecture & Invariants

### Sealed Trips & Key Boundaries

Read `docs/private-trips.md` before changing invites, recovery, events, keys, or `lib/data.ts`.

- **No plaintext content on the server.** Predictions, calls, verdicts, comments, reactions, bills (`bill.rev`, incl. settlements), and kept phrases (`phrase.keep`/`phrase.drop`) are client-encrypted envelopes in `events`; trip names live in `trips.name_enc`. Never add a plaintext content column or a server-side check that requires plaintext.
- **Client-side rules, server-side ordering.** `appendEvent` validates only seat, `key_epoch`, size (≤16 KiB), and shape under the trip row lock so `events.seq` is both trip order and commit order. Because the server cannot refuse a rule violation, every phone runs `lib/replay.ts` before posting (`sealEvent` in `components/trip-store.tsx`) — new rules go in replay and surface through that pre-check; UI views derive via `lib/views.ts`.
- **Keys never pass through the server in the clear.** Invite and rekey secrets stay in URL fragments; passkey PRF backups live encrypted in `keyring_wraps`. Key rotation (`bumpEpoch`) wraps new epoch keys (`key_grants`) strictly to the `member.hello` `mkPub` announced inside the sealed log — never encrypt to a server-supplied public key or add a path that returns a key to the server.
- **Seat removal triggers rotation.** Leaving, removal, and account deletion go through `dropSeat`, which marks `trips.key_stale_since` so an organiser rotates keys. Never add a seat-removal path that skips this mark.
- **Dual-recorded roles.** `setRole` must update `memberships.role` and append a sealed `member.role` event in one transaction; demoting the last organiser is forbidden.
- **Recovery is seat-only and loud.** `recoveries` is member-scoped (no `trip_id`), 30-minute TTL, single-use, one live link per member, restores only the seat (never keys), logs at `warn`, lists on `/t/[tripId]/members`, and displays a root banner (`recoveryNoticeFor`) until shut or aged out.
- **Only two URL-reachable disclosures:** `/join/[code]` (link-encrypted preview in `invites.preview`) and `/card/[marketId]` (explicitly shared snapshot in `cards`, removable by any trip member via `unpublishCard`). Never add a third without explicit user disclosure.

### Predictions, Money & Legal Boundaries

- **Stamps are never money.** To remain a social game (PROGA 2025 / store gambling rules): no purchases, cash-out, prizes, UPI links, or real-money amounts on predictions.
- **18+ and terms gate:** Every sign-up path must set `members.terms_accepted_at` (Google sign-in carries acceptance in a signed cookie; pre-gate members see `TermsNudge` until accepted).
- **Strict vocabulary split:** UI copy uses _prediction / call / resolve / pool / stamp / points_ — never _bet, wager, stake (as money), odds, payout, cash_. Code keeps `market / stake / settle* / amountC`. Do not half-rename either.
- **Pure logic in `lib/`, I/O in `lib/data.ts`.** `lib/data.ts` imports env + DB pool, so put new derivation/math in pure `lib/*.ts` modules rather than inline there.
- **Settlement, bank & leaderboard invariants:** Amounts are integer centi-pies end to end; format only at the edge (`lib/pies.ts`). Payouts are zero-sum via largest-remainder rounding (`lib/engine.ts`). Infinite bank — never gate calls on balance; `trips.max_stake_pies` is the only brake and cannot be lowered once a trip has events (`updateTrip`). Never persist derived balances, scores, or profiles. On `/t/[tripId]/members`, `leaderboard` (`lib/views.ts`) is the sole stats source in `components/leaderboard.tsx` — never add a per-member `netOf` beside it.
- **Bills & FX:** Real money appears only in sealed bill events (ledger only, never a payment rail). Two-currency settlement converts foreign nets with the server-fetched public rate (`lib/rates.ts`, `FX_BASE_URL`, 1h cache) plus the 5% forex surcharge (`FX_SURCHARGE_BPS` in `lib/fx.ts`). If no rate is available, settle each currency separately — never guess a rate.

### Multi-Tenancy, Auth & State

- **Server-side seat checks everywhere.** Every trip-scoped read/write in `lib/data.ts` must verify membership server-side; pages under `/t/[tripId]` start with `requireTrip`.
- **Identity & uniqueness:** Member names are unique per trip (for `@mentions`), not globally — enforce on join and rename across all of a member's trips. Pass emails through `normalizeEmail` (`lib/email.ts`) before any lookup/write (Gmail dot normalization); `members.email` is nullable for link-joined members.
- **Passkeys (`lib/webauthn.ts`, `lib/auth.ts`):** Challenges live in single-use signed cookies scoped by `PasskeyPurpose` — never cross purposes. Deliberately ignore `aaguid` and attestation statements.
- **Account deletion (`deleteAccount`):** Scrubs PII in one transaction while retaining the row as `"Departed member"` so append-only replay stays intact.
- **Seen state & avatars:** Opened predictions are client-only `localStorage` (`components/seen.ts`), marked in a client effect (never on link prefetch, never as an event); only `memberships.inbox_seen_at` is stored on the server (updated on `/inbox`). Generated monograms seed on `member.id`, never `name`.
- **Legacy compatibility:** `phrase.keep`'s optional `keeper` field is honoured only from an organiser for one pre-sealing phrasebook; never set it in new code.

### Interpreter (`/talk`) & Lingo

- **Ephemeral by default.** `/talk` turns live only in tab state — never auto-save transcripts or audio. Only explicit member taps persist phrases as sealed `phrase.keep`/`phrase.drop` events (`lib/phrases.ts`), carrying their own `language` and `tag` so `voiceFor` refuses mismatched server voices.
- **No server ASR.** Speech recognition uses the browser Web Speech API only (with text fallback); never add server-side transcription without a vendor that actually provides ASR. Server TTS fallback is MiniMax `/v1/t2a_v2` (`lib/speech.ts`); verify voice IDs and new destinations with `pnpm speech:check`.
- **Single source of destination config.** Add destinations only in `lib/talk.ts` (`DESTINATIONS` — language, currency, IANA timezone for `tripToday`, `atmosphere`, optional polite `particles`) and new currencies in `lib/split.ts` (`CURRENCY_INFO`). Never hard-code destination specifics elsewhere.
- **Lingo vs. destination language:** All flavored UI copy lives in `lingo.yaml` (every lingo must match `english`'s exact keys; buttons, nav, and rule errors stay plain). Never add destination interpreter languages to `lingo.yaml`.

## Code, Logging & Styling Conventions

- **Explicit `.ts` extensions** on relative imports in `lib/` and `scripts/` so plain `node scripts/*.ts` works with Node type stripping.
- **Environment & build metadata:** `lib/env.ts` (Zod-validated; blank values treated as unset) is the sole runtime reader of `process.env`, except `instrumentation.ts` (`NEXT_RUNTIME`) and build-time `next.config.ts` (`GIT_SHA`). Runtime code reads commit info only via `lib/build.ts`.
- **Structured logging only (`lib/logger.ts`):** Pino JSON lines on stdout (`instrumentation.ts` routes `console` in production). Log ids, roles, counts, timings, and errors — never emails, link codes, keys, cookies, or sealed content. Client crashes report only via `reportClientErrorAction` (`lib/report.ts` masks link codes). CLI scripts may print to `console`.
- **Styling & layout (`app/globals.css`):** Use CSS theme tokens and `.atmo-*` classes — never hard-code hex colors in DOM components. `.ticket-divider` relies on `--ticket-notch`. `/talk` hides trip workspace chrome only when matching `<Sealed>`'s open predicate so root security/terms banners remain visible.

## Dependencies, Build & Deploy

- **pnpm & supply chain:** `pnpm-workspace.yaml` uses `nodeLinker: hoisted` (keeps Next standalone tracing identical locally and in Docker) and `trustPolicy: no-downgrade`. Honor `trustPolicy` and Renovate's 7-day `minimumReleaseAge` (`renovate.json`) — pin older versions if needed, and never weaken policies or add exclusions without owner approval.
- **Pinning & Renovate:** Pin GitHub Actions to commit SHAs (`# vX.Y.Z`) and Docker images to digests. Do not hand-bump dependencies managed by `renovate.json`; Biome updates land in their own PR (`customManagers:biomeVersions` keeps `biome.json`'s `$schema` in sync).
- **Single arm64 image:** `Dockerfile` + `next.config.ts` (`outputFileTracingIncludes`) bundle `scripts/`, `drizzle/`, `lib/`, and migration deps so one image serves the app and runs `scripts/migrate.ts`. CI attests `main` images with Sigstore (`actions/attest-build-provenance`).
- **Two-file deploy (`.github/workflows/ci.yml`):** Copies `docker-compose.yml` and a rendered `.env` to the server, then runs `docker compose up -d --no-build --wait app` (gated by the `app` healthcheck). Any new env var must be added to `lib/env.ts`, `.env.example`, and the `.env` heredoc in `.github/workflows/ci.yml`. Keep logic out of the SSH step.
- **No host ports in `docker-compose.yml`:** Host port bindings live only in local-only `docker-compose.override.yml`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

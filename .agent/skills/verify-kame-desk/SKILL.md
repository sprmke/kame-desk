---
name: verify-kame-desk
description: Launch this worktree's KameDesk (DoctorDesk) on its own local seeded database, sign in as a seeded clinic user, drive the web app like a user, check the database rows it wrote and capture screenshots. Use to prove a UI or flow change works in the real app before review.
---

# verify-kame-desk

`control.mjs` is a small CLI on the web app's `@playwright/test`. Each command prints one JSON object; `"ok": false`
exits 1 with `error` and `hint`. From the worktree root: `C=.agent/skills/verify-kame-desk/control.mjs`, then
`node $C --help`. Feature map: [features/README.md](features/README.md).

Local only. Nothing here talks to Neon, R2, OpenAI, Anthropic or a deployed API, and `up` refuses a database or Redis
URL that is not loopback. macOS only: it reads process details with the BSD `ps` and `lsof`.

## Launch

`node $C up` takes 1 to 5 minutes (a new database is migrated and seeded first): run it with a 10 minute timeout or
in the background, then poll `doctor`. A second `up` while one is starting waits for it; an `up` on a running stack
runs `doctor` and returns `"reused": true`.

What `up` does, in order:

1. Starts the repo's Docker services (`postgres redis minio mailhog`, compose project `doctordesk`) when any is not
   running, and waits for Postgres.
2. Creates this worktree's own database, `doctordesk_wt_<10 hex of the worktree path>`, on that Postgres, runs
   the Alembic migrations to head and `python -m app.seed` (a no-op when the seed is already there), both from the
   empty folder `.local/verify/run` with the API environment below.
3. Starts uvicorn (`--reload`) on `127.0.0.1`, port `8700 + (web port % 100)` or the next free one in 8700 to 8799,
   from the empty folder `.local/verify/run`, so `apps/api/.env` is never read. Its environment is only `PATH`,
   `HOME`, `USER`, `LOGNAME`, `SHELL`, `TMPDIR`, `LANG` plus `PYTHONPATH` (the API folder), `DATABASE_URL`, `REDIS_URL` (the config defaults with
   this worktree's database and a Redis db index from 1 to 15), `ENVIRONMENT=local`, `CORS_ORIGINS`, `WEB_BASE_URL`,
   and empty `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`.
4. Starts `vite dev` on `127.0.0.1`, on this worktree's sticky port from `scripts/dev/local-dev-port.mjs` (3700 to
   3799 in an Orca worktree, 3100 in the primary checkout) or the next free one in 3700 to 3799, with `VITE_API_URL`
   set to that API.
5. Returns `ok` only after: the API health check answers, the seeded owner signs in through the API into the seed
   clinic, the seeded patient is found through the API, `/login` answers 200 and the served `VITE_API_URL` is this
   API.

Log: `.local/verify/up.log`. State (PIDs with start time and folder, ports, database name, width):
`.local/verify/state.json`, claimed with an exclusive create and removed when `up` fails.

## Doctor

`node $C doctor` is read-only. Drive only when `ok` is true. Checks: the four Docker services run; the API and web
processes are the ones `up` started (PID, start time, folder) and own their ports; the database is this worktree's and
on loopback; the served `VITE_API_URL` is this worktree's API; the API health check; the seeded owner and patients
exist. It also prints `database.psql`, the command to read rows this worktree wrote, and `warnings` (seeded on an
earlier day, HEAD moved since `up`).

## Drive

```bash
node $C login owner                        # owner, reception or admin; password read from the seed
node $C open /dashboard/patients           # paths on this worktree's web origin only
node $C snapshot                           # accessibility tree: roles and names for click and fill
node $C click link "Patients"              # exact name first, then a unique substring; visible elements only
node $C click button Arrived --in "button:Patricia Lim"   # scope to one card, row or dialog
node $C fill Search "Maria Santos"         # label or placeholder
node $C press Escape
node $C wait-settle
node $C console                            # errors since the last command; "clean": true when none
```

- Each command checks the page is on this worktree's exact origin before and after it acts, then waits until
  requests finish and the layout stops moving (`"settled": true`; when false, `pending` lists open requests).
  Open requests are tracked by the watcher process for the browser's whole life (in `.local/verify/inflight.json`),
  so a request a previous command started and never finished still blocks. Every open request blocks settling,
  however long it hangs; requests of a page the browser navigated away from are dropped; only a response that is an event stream
  (`text/event-stream`: the clinic assistant and the SOAP draft) stops blocking once its headers arrive. A visible
  loading state (`[data-slot="skeleton"]`, `[aria-busy="true"]`, `.animate-spin`) blocks too. After 15 seconds the
  command returns `"settled": false` with `pending` (open requests, or the loading state).
- A watcher process records console errors, page errors, HTTP 5xx and failed requests for the browser's whole life.
  Every command, failed ones too, returns and clears them in `errors` with `url` and `viewport`. Any entry is a
  finding. `console` fails when the watcher was not running, rather than reporting clean.
- One headless Chrome per worktree stays open between commands, so a dialog opened by one command is still open.
- Prove writes in the database too: `doctor` prints `database.psql`; append `-tAc "<select ...>"`.
- `--` ends flags: `node $C fill Notes -- --not-a-flag`.

## Evidence

`node $C screenshot [--name <slug>] (--matrix | [--width 375|820|1280|1440] [--theme light|dark]) [--full] [--pr <n>]`
waits for the layout to settle and writes
`~/Projects/personal-projects/kame-ops/state/evidence/kame-desk-<pr|local>/<HEAD>/<name>-<width>-<theme>.png` (HEAD
read at capture, with `-dirty` added when the worktree has uncommitted changes, so such shots never pass as the
commit's evidence; `KAME_EVIDENCE_DIR` moves the root, never into the worktree). The default name is the page path.

- `--matrix` is the repo's design review set (the same as `pnpm run capture:design-screenshots`): 375, 820 and 1440,
  each in light and dark, six full-page files from the current page. Use it for every UI change. `--width` and `--theme` take
  one shot; 1280 is there for the kame-ops done gate's 375 and 1280 pair. A single shot's width and theme stay for
  later commands; `--matrix` puts the previous ones back.
- The theme goes through the app's own theme state: `prefers-color-scheme` is emulated and `dd-theme` is set to
  `system`, so the app follows it. When the page held an explicit light or dark choice (someone used the theme
  button), it is reloaded once so the app drops that choice (an open dialog closes then). The shot fails if the page
  does not end up in the asked theme.
- It keeps nothing and fails when the layout does not settle, when the error watcher was not running or stopped during
  the run, or when the browser saw an error or a 5xx response since the last command or during the capture (it
  checks again after each shot and deletes the image). In a `--matrix` run one failure deletes the whole set. A
  loading or broken screen never becomes evidence.
- With `--pr`, `st-agent evidence upload <pr url>` finds the files; never commit media.

- Drive the real user path (links, buttons, forms), not API calls or test-only endpoints.
- Capture the action and the resulting state with `errors` empty, and check the row it wrote with `database.psql`.
- Seed data and seeded users only. When the seed lacks what a journey needs, the journey fails and the reason goes in
  that feature's Gotchas. Never weaken a journey to make it pass.
- Prove a UI change with `--matrix`: the dashboard swaps the sidebar for a bottom bar and the waiting room board for
  tabs below `lg`, so 375 and 820 differ from 1440.

## Cleanup

`node $C down` stops the error watcher, Chrome, the web server and the API (each process group, only after its PID,
start time and folder still match; a group whose leader already exited is still stopped). It deletes the state and
browser profile, and keeps this worktree's database, the shared Docker services and the evidence. Run it after every
failed attempt too. During a starting `up`, `down` stops that `up`, which cleans up after itself once its current step (migrate or
seed) ends; `down` waits up to 5 minutes for that.

`node $C reset` is destructive: it runs `dropdb` on this worktree's own database, `doctordesk_wt_<10 hex of the
worktree path>`, on the local Postgres container, and nothing else (the name is derived from the worktree path, never
taken from input). It is refused while the stack is recorded as running, so run `down` first. `node $C reset
--dry-run` only names the database it would drop. The next `up` recreates, migrates and seeds it.

## Gotchas

- The Postgres, Redis, MinIO and Mailhog containers are shared by every checkout and worktree of this repo; only the
  database is per worktree. The Redis db index comes from the database name, so two worktrees share one about 1 time
  in 15; nothing runs queued jobs here, so that is harmless. `up` may start or recreate a stopped service with
  `docker compose up -d`. If the containers stop under you (another project's script, Docker restarting), `doctor`
  fails on "docker services": run `down`, then `up`.
- No ARQ worker runs: jobs (transcription, embeddings, recurring expansion, reminders) are queued and never run.
- AI features have no keys, so the clinic assistant and AI drafts cannot be proven here.
- The seed dates "today" when it ran. After midnight Manila, `doctor` warns; `down`, `reset`, `up` gives today's
  appointments again.
- Journeys write to the database (check-in, bookings, payments). A rerun needs another seeded record, or `reset`.
- The API reloads on code changes and Vite hot-reloads the web app. After a new migration, run `down` and `up`.
- `down` deletes the browser profile, so sign in again after `up`.
- Known bug, https://github.com/sprmke/kame-desk/issues/21: in a reused browser, clicks and keys can stop reaching
  the page once the command that launched Chrome has exited, so a second `login` fails with "still on /login". Until
  it is fixed, run `down` and `up` before switching users.

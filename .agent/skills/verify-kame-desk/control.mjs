#!/usr/bin/env node
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stripVTControlCharacters } from "node:util";

const SELF = fileURLToPath(import.meta.url);
const SKILL = path.dirname(SELF);
const ROOT = path.resolve(SKILL, "../../..");
const API_DIR = path.join(ROOT, "apps/api");
const WEB_DIR = path.join(ROOT, "apps/web");
const DIR = path.join(ROOT, ".local/verify");
const RUN_DIR = path.join(DIR, "run");
const STATE_FILE = path.join(DIR, "state.json");
const ERRORS_FILE = path.join(DIR, "errors.jsonl");
const WATCH_READY = path.join(DIR, "watcher.ready");
const INFLIGHT_FILE = path.join(DIR, "inflight.json");
const PROFILE = path.join(DIR, "chrome-profile");
const LOG = path.join(DIR, "up.log");
const SEED_CONSTANTS = path.join(API_DIR, "app/seed/constants.py");
const EVIDENCE_ROOT = path.resolve(
  process.env.KAME_EVIDENCE_DIR ??
    path.join(
      os.homedir(),
      "Projects/personal-projects/kame-ops/state/evidence",
    ),
);

const SERVICES = ["postgres", "redis", "minio", "mailhog"];
const WEB_RANGE = [3700, 3799];
const API_RANGE = [8700, 8799];
const WIDTHS = { 375: 812, 820: 1180, 1280: 900, 1440: 900 };
const THEMES = ["light", "dark"];
export const SCREEN_MATRIX = THEMES.flatMap((theme) =>
  [375, 820, 1440].map((width) => ({ width, theme })),
);
const USERS = {
  owner: "OWNER_EMAIL",
  reception: "RECEPTION_EMAIL",
  admin: "ADMIN_EMAIL",
};
const LOADING_SELECTOR =
  '[data-slot="skeleton"], [aria-busy="true"], .animate-spin';
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
const KEEP_ENV = ["PATH", "HOME", "USER", "LOGNAME", "SHELL", "TMPDIR", "LANG"];

const HELP = `verify-kame-desk: drive this worktree's KameDesk on local seed data.
Each command prints one JSON object; "ok": false exits 1 with "error" and "hint".

Usage: node .agent/skills/verify-kame-desk/control.mjs <command> [args] [--flags] [-- literal args]

  up                    shared local Docker services, this worktree's own database
                        (migrated + seeded), API and web on this worktree's ports.
                        Takes 1 to 5 minutes: run it with a long timeout.
  doctor                read-only: our processes, loopback database and API, seed
  login <user>          sign in through /login as owner, reception or admin
                        e.g. login owner
  open <path>           go to a path on this worktree's web origin
                        e.g. open /dashboard/patients
  snapshot              accessibility tree: roles and names for click and fill
  click <role> <name>   e.g. click link "Patients" (exact name, else unique substring)
                        --in role:name scopes to one element, e.g.
                        click button Arrived --in "button:Patricia Lim"
  fill <label> <text>   label or placeholder, e.g. fill Search "Maria Santos"
                        (--in role:name works here too)
  press <keys>          e.g. press Escape
  wait-settle           wait until requests finish and the layout stops moving
  console               console errors, page errors, HTTP 5xx and failed requests
                        since the last command
  screenshot            PNG once the layout settles with no errors before or during
                        the capture (else it fails and keeps nothing), outside the
                        worktree, under ${EVIDENCE_ROOT}/kame-desk-<pr|local>/<head>/
                        as <name>-<width>-<theme>.png
                        --matrix: the design review set, 375, 820 and 1440 in light
                        and dark (6 full-page files); else --width 375|820|1280|1440 and
                        --theme light|dark (both kept for later commands)
                        --name <slug> (default: the page path), --pr <number>, --full
                        e.g. screenshot --name patients --matrix --pr 14
  down                  stop only what up started (checked by PID, start time and
                        folder) and the browser; keeps the database and evidence
  reset [--dry-run]     reset runs dropdb on this worktree's own database
                        (doctordesk_wt_<hash>, refused while up is recorded);
                        --dry-run only names it. The next up recreates, migrates
                        and seeds it
`;

const COMMANDS = {
  up: { arity: 0 },
  doctor: { arity: 0 },
  login: { arity: 1 },
  open: { arity: 1 },
  snapshot: { arity: 0 },
  click: { arity: 2, flags: { in: "value" } },
  fill: { arity: 2, flags: { in: "value" } },
  press: { arity: 1 },
  "wait-settle": { arity: 0 },
  console: { arity: 0 },
  screenshot: {
    arity: 0,
    flags: {
      width: "value",
      theme: "value",
      matrix: "boolean",
      full: "boolean",
      name: "value",
      pr: "value",
    },
  },
  down: { arity: 0 },
  reset: { arity: 0, flags: { "dry-run": "boolean" } },
};

class CliError extends Error {
  constructor(message, hint) {
    super(message);
    this.hint = hint;
  }
}
const fail = (message, hint = "run control.mjs --help") => {
  throw new CliError(message, hint);
};

export function parseArgs(argv) {
  const help = { command: "help", args: [], flags: {} };
  const [command, ...rest] = argv;
  if (!command || ["help", "--help", "-h"].includes(command)) return help;
  const spec = COMMANDS[command];
  if (!spec) fail(`unknown command "${command}"`);
  const args = [];
  const flags = {};
  let literal = false;
  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (literal || !token.startsWith("--")) {
      args.push(token);
      continue;
    }
    if (token === "--") {
      literal = true;
      continue;
    }
    if (token === "--help") return help;
    const [key, inline] = token.slice(2).split(/=(.*)/s);
    const kind = spec.flags?.[key];
    if (!kind) fail(`${command} does not take --${key}`);
    if (kind === "boolean") {
      if (inline !== undefined) fail(`--${key} takes no value`);
      flags[key] = true;
      continue;
    }
    const value = inline ?? rest[++i];
    if (
      value === undefined ||
      value === "" ||
      (inline === undefined && value.startsWith("--"))
    ) {
      fail(`--${key} needs a value`);
    }
    flags[key] = value;
  }
  if (args.length !== spec.arity)
    fail(`${command} takes ${spec.arity} argument(s), got ${args.length}`);
  if (command === "login" && !USERS[args[0]]) {
    fail(
      `"${args[0]}" is not a seeded user`,
      "use: login owner, login reception or login admin",
    );
  }
  if ("width" in flags) {
    flags.width = Number(flags.width);
    if (!WIDTHS[flags.width]) fail("--width must be 375, 820, 1280 or 1440");
  }
  if ("theme" in flags && !THEMES.includes(flags.theme))
    fail("--theme must be light or dark");
  if (flags.matrix && ("width" in flags || "theme" in flags))
    fail("--matrix takes every width and theme: drop --width and --theme");
  if ("name" in flags && !NAME_RE.test(flags.name)) {
    fail(
      "--name must be lowercase letters, digits and dashes, like patients-list",
    );
  }
  if ("pr" in flags && !/^[1-9]\d*$/.test(flags.pr))
    fail("--pr must be a PR number");
  if ("in" in flags && !/^[a-z]+:.+$/.test(flags.in))
    fail('--in takes role:name, like --in "button:Patricia Lim"');
  return { command, args, flags };
}

export function isSameOrigin(target, base) {
  try {
    return new URL(target, base).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

export function isLoopbackUrl(value) {
  try {
    const host = new URL(value).hostname;
    return (
      ["localhost", "[::1]"].includes(host) || /^127(\.\d{1,3}){3}$/.test(host)
    );
  } catch {
    return false;
  }
}

function isInside(file, dir) {
  const rel = path.relative(dir, file);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export function evidenceFile({ root, repoRoot, pr, head, name, width, theme }) {
  if (isInside(root, repoRoot)) {
    fail(
      `evidence folder ${root} is inside the worktree`,
      "media is never committed: unset KAME_EVIDENCE_DIR",
    );
  }
  if (!NAME_RE.test(name)) fail(`"${name}" is not a valid screenshot name`);
  const file = path.resolve(
    root,
    `kame-desk-${pr ?? "local"}`,
    head,
    `${name}-${width}-${theme}.png`,
  );
  if (!isInside(file, root) || isInside(file, repoRoot))
    fail(`${file} is outside ${root}`);
  return file;
}

export const blockingRequests = (entries) =>
  entries.filter((entry) => !entry.streaming);

export function requestTracker(onChange) {
  const open = new Map();
  let doc = 0;
  return {
    entries: () => [...open.values()].map((entry) => ({ ...entry })),
    request(key, url, type) {
      if (type === "websocket" || type === "eventsource") return;
      open.set(key, { url, doc, streaming: false });
      onChange();
    },
    response(key, { navigation, contentType }) {
      if (navigation) {
        doc++;
        for (const [other, entry] of open)
          if (entry.doc < doc && other !== key) open.delete(other);
      }
      const entry = open.get(key);
      if (entry && /text\/event-stream/i.test(contentType))
        entry.streaming = true;
      onChange();
    },
    done(key) {
      if (open.delete(key)) onChange();
    },
  };
}

export function writeInflight(file, entries) {
  const tmp = `${file}.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(entries));
  fs.renameSync(tmp, file);
}

export function readInflight(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export const evidenceHead = (sha, porcelain) =>
  porcelain.trim() ? `${sha}-dirty` : sha;

export async function captureChecked({ capture, drain, remove, watching }) {
  const refused = (errors, during) => ({
    file: null,
    errors,
    during,
    unwatched: errors.length === 0,
  });
  const before = drain();
  if (before.length || !watching()) return refused(before, false);
  const file = await capture();
  await sleep(250);
  const during = drain();
  if (!during.length && watching())
    return { file, errors: [], during: false, unwatched: false };
  remove(file);
  return refused(during, true);
}

export const themeNeedsReload = (stored) =>
  stored === "light" || stored === "dark";

export const parseErrorLines = (text) =>
  text
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return { type: "unparsed", text: line };
      }
    });

export function isOwned(record, actual) {
  return Boolean(
    record?.pid &&
    record.start &&
    record.cwd &&
    actual.start === record.start &&
    actual.cwd === record.cwd,
  );
}

export const worktreeDbName = (root) =>
  `doctordesk_wt_${createHash("sha1").update(root).digest("hex").slice(0, 10)}`;

export function seedConstants(text) {
  const read = (name) =>
    text.match(new RegExp(`^${name} = "([^"]+)"$`, "m"))?.[1] ??
    fail(
      `${name} is missing from apps/api/app/seed/constants.py`,
      "update control.mjs to match the seed",
    );
  return {
    password: read("DEMO_PASSWORD"),
    clinicName: read("CLINIC_NAME"),
    clinicSlug: read("CLINIC_SLUG"),
    emails: Object.fromEntries(
      Object.entries(USERS).map(([user, name]) => [user, read(name)]),
    ),
    patient:
      text.match(/full_name="([^"]+)"/)?.[1] ??
      fail("no seeded patient in constants.py"),
  };
}

export function portCandidates(start, [lo, hi]) {
  const span = hi - lo + 1;
  const offset = start >= lo && start <= hi ? start - lo : 0;
  return [
    ...new Set([
      start,
      ...Array.from({ length: span }, (_, i) => lo + ((offset + i) % span)),
    ]),
  ];
}

const sh = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: ROOT, stdio: "pipe", ...opts })
    .toString()
    .trim();

function probe(cmd, args, opts) {
  try {
    return sh(cmd, args, opts);
  } catch {
    return "";
  }
}

function logged(cmd, args, opts) {
  const out = fs.openSync(LOG, "a");
  try {
    execFileSync(cmd, args, {
      cwd: ROOT,
      ...opts,
      stdio: ["ignore", out, out],
    });
  } catch {
    fail(
      `${path.basename(cmd)} ${args.slice(0, 4).join(" ")} failed`,
      `read ${LOG}`,
    );
  } finally {
    fs.closeSync(out);
  }
}

const readState = () => {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};
const writeState = (state) =>
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);
const head = () => sh("git", ["rev-parse", "--short=12", "HEAD"]);
const listenerPids = (port) =>
  probe("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"])
    .split("\n")
    .filter(Boolean)
    .map(Number);
const pgidOf = (pid) => Number(probe("ps", ["-o", "pgid=", "-p", `${pid}`]));
const cwdOf = (pid) =>
  probe("lsof", ["-a", "-p", `${pid}`, "-d", "cwd", "-Fn"]).match(
    /^n(.*)$/m,
  )?.[1];
const inspect = (pid) => ({
  start: probe("ps", ["-o", "lstart=", "-p", `${pid}`]),
  cwd: cwdOf(pid),
});
const owned = (record) =>
  Boolean(record?.pid) && isOwned(record, inspect(record.pid));
const groupAlive = (pgid) => Boolean(probe("pgrep", ["-g", `${pgid}`]));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const webRequire = createRequire(path.join(WEB_DIR, "package.json"));

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function signalGroup(pgid, sig) {
  try {
    process.kill(-pgid, sig);
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

async function waitFor(check, ms, every = 500) {
  for (const deadline = Date.now() + ms; Date.now() < deadline;) {
    const value = await check();
    if (value) return value;
    await sleep(every);
  }
  return null;
}

function cleanEnv(extra) {
  const env = Object.fromEntries(
    KEEP_ENV.filter((k) => process.env[k]).map((k) => [k, process.env[k]]),
  );
  return { ...env, ...extra };
}

function launch(cmd, args, opts) {
  const out = fs.openSync(LOG, "a");
  const child = spawn(cmd, args, {
    ...opts,
    detached: true,
    stdio: ["ignore", out, out],
  });
  fs.closeSync(out);
  child.unref();
  return { pid: child.pid, ...inspect(child.pid) };
}

async function stop(name, record) {
  if (!record?.pid) return null;
  const leftover = !alive(record.pid) && groupAlive(record.pid);
  if (!owned(record) && !leftover) {
    return {
      name,
      pid: record.pid,
      stopped: false,
      reason: "not running, or no longer ours",
    };
  }
  signalGroup(record.pid, "SIGTERM");
  const gone = await waitFor(
    () => !alive(record.pid) && !groupAlive(record.pid),
    10_000,
    250,
  );
  if (!gone && (owned(record) || !alive(record.pid))) {
    signalGroup(record.pid, "SIGKILL");
    const killed = await waitFor(() => !groupAlive(record.pid), 5_000, 250);
    if (!killed)
      return {
        name,
        pid: record.pid,
        stopped: false,
        reason: "still running after SIGKILL",
      };
  }
  return { name, pid: record.pid, stopped: true };
}

async function stopRecorded(state) {
  const results = [];
  for (const name of ["watcher", "browser", "web", "api"]) {
    const record =
      name === "web" || name === "api" ? state?.[name]?.proc : state?.[name];
    const result = await stop(name, record);
    if (result) results.push(result);
  }
  for (const file of [STATE_FILE, ERRORS_FILE, WATCH_READY, INFLIGHT_FILE])
    fs.rmSync(file, { force: true });
  fs.rmSync(PROFILE, { recursive: true, force: true });
  return results;
}

const compose = (args, opts) => sh("docker", ["compose", ...args], opts);
const psql = (db, sql) =>
  sh("docker", [
    "compose",
    "exec",
    "-T",
    "postgres",
    "psql",
    "-U",
    db.user,
    "-d",
    db.name,
    "-tAc",
    sql,
  ]);
let seedCache;
const loadSeed = () =>
  (seedCache ??= seedConstants(fs.readFileSync(SEED_CONSTANTS, "utf8")));
const apiDatabaseUrl = (pid) =>
  probe("ps", ["-wwE", "-p", `${pid}`, "-o", "command="]).match(
    /\bDATABASE_URL=(\S+)/,
  )?.[1] ?? null;
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;

function apiDefaults() {
  const code =
    "import json; from app.core.config import Settings; s = Settings(); " +
    "print(json.dumps({'database_url': s.database_url, 'redis_url': s.redis_url}))";
  const out = sh("uv", ["run", "--project", API_DIR, "python", "-c", code], {
    cwd: RUN_DIR,
    env: cleanEnv({ PYTHONPATH: API_DIR }),
  });
  const defaults = JSON.parse(out.split("\n").pop());
  for (const [key, value] of Object.entries(defaults)) {
    if (!isLoopbackUrl(value)) {
      fail(
        `the API's default ${key} is not loopback`,
        "up only drives local services; check apps/api/app/core/config.py",
      );
    }
  }
  return defaults;
}

function localDb(defaults) {
  const url = new URL(defaults.database_url);
  return {
    name: worktreeDbName(ROOT),
    host: url.hostname,
    port: url.port,
    user: decodeURIComponent(url.username),
  };
}

function apiEnv(defaults, db, webOrigin) {
  const dbUrl = new URL(defaults.database_url);
  dbUrl.pathname = `/${db.name}`;
  const redisUrl = new URL(defaults.redis_url);
  redisUrl.pathname = `/${1 + (parseInt(db.name.slice(-4), 16) % 15)}`;
  return cleanEnv({
    PYTHONPATH: API_DIR,
    DATABASE_URL: dbUrl.toString(),
    REDIS_URL: redisUrl.toString(),
    ENVIRONMENT: "local",
    CORS_ORIGINS: webOrigin,
    WEB_BASE_URL: webOrigin,
    OPENAI_API_KEY: "",
    ANTHROPIC_API_KEY: "",
  });
}

async function stickyWebPort() {
  const common = sh("git", [
    "rev-parse",
    "--path-format=absolute",
    "--git-common-dir",
  ]);
  process.env.ORCA_WORKTREE_PATH = ROOT;
  process.env.ORCA_ROOT_PATH = path.dirname(common);
  delete process.env.LOCAL_DEV_PORT;
  const mod = await import(
    pathToFileURL(path.join(ROOT, "scripts/dev/local-dev-port.mjs")).href
  );
  return mod.LOCAL_DEV_PORT;
}

function pickPort(start, range) {
  return (
    portCandidates(start, range).find((port) => !listenerPids(port).length) ??
    fail(
      `no free port in ${range.join("-")}`,
      "stop a dev server you started, then run up",
    )
  );
}

function ensureServices() {
  const running = compose(["ps", "--status", "running", "--services"]).split(
    "\n",
  );
  if (SERVICES.every((s) => running.includes(s))) return "reused";
  logged("docker", ["compose", "up", "-d", ...SERVICES]);
  return "started";
}

async function servedApiUrl(webOrigin) {
  try {
    const res = await fetch(`${webOrigin}/src/lib/apiBase.ts`, {
      signal: AbortSignal.timeout(30_000),
    });
    return (await res.text()).match(/"VITE_API_URL":\s*"([^"]*)"/)?.[1] ?? null;
  } catch {
    return null;
  }
}

async function httpStatus(url) {
  try {
    return (
      await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(30_000),
      })
    ).status;
  } catch {
    return 0;
  }
}

async function apiFixture(apiOrigin, seed) {
  const base = `${apiOrigin}/api/v1`;
  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: seed.emails.owner, password: seed.password }),
    signal: AbortSignal.timeout(30_000),
  });
  if (login.status !== 200)
    fail(`seeded owner cannot sign in (HTTP ${login.status})`, `read ${LOG}`);
  const auth = await login.json();
  if (auth.clinic_name !== seed.clinicName)
    fail(`owner lands in "${auth.clinic_name}", not the seed clinic`);
  const patients = await fetch(
    `${base}/patients?q=${encodeURIComponent(seed.patient)}&page_size=1`,
    {
      headers: {
        authorization: `Bearer ${auth.tokens.access_token}`,
        "x-clinic-id": auth.clinic_id,
      },
      signal: AbortSignal.timeout(30_000),
    },
  );
  const total = patients.status === 200 ? (await patients.json()).total : 0;
  if (!total)
    fail(`seed patient "${seed.patient}" not found via the API`, `read ${LOG}`);
  return {
    user: seed.emails.owner,
    clinic: auth.clinic_name,
    patient: seed.patient,
  };
}

function claim(record) {
  try {
    fs.writeFileSync(STATE_FILE, `${JSON.stringify(record, null, 2)}\n`, {
      flag: "wx",
    });
    return true;
  } catch (error) {
    if (error.code === "EEXIST") return false;
    throw error;
  }
}

async function up() {
  fs.mkdirSync(RUN_DIR, { recursive: true });
  const self = { pid: process.pid, ...inspect(process.pid) };
  while (!claim({ phase: "starting", up: self })) {
    const state = readState();
    if (!state) {
      await sleep(200);
      continue;
    }
    if (state.phase === "ready") {
      const report = await doctor();
      if (report.ok) return { ...report, reused: true };
      fail(
        "this worktree's stack is up but doctor fails",
        "run doctor to see which check, then down and up",
      );
    }
    if (owned(state.up)) {
      const done = await waitFor(
        () => {
          const now = readState();
          return !now || now.phase !== "starting" || !owned(now.up);
        },
        600_000,
        1000,
      );
      if (!done || !readState())
        fail(
          `the up in pid ${state.up.pid} did not finish`,
          `read ${LOG}, then up again`,
        );
      continue;
    }
    const current = readState()?.up;
    if (current?.pid === state.up?.pid && current?.start === state.up?.start)
      await stopRecorded(state);
  }
  let cleaning = null;
  const cleanup = () => (cleaning ??= stopRecorded(readState()));
  const onSignal = () => cleanup().then(() => process.exit(130));
  const signals = ["SIGINT", "SIGTERM", "SIGHUP"];
  signals.forEach((s) => process.on(s, onSignal));
  try {
    return await start(self);
  } catch (error) {
    await cleanup();
    throw error;
  } finally {
    signals.forEach((s) => process.off(s, onSignal));
  }
}

async function start(self) {
  fs.writeFileSync(LOG, "");
  const state = { phase: "starting", up: self, head: head() };
  const save = () => writeState(state);
  const seed = loadSeed();
  state.services = ensureServices();
  const defaults = apiDefaults();
  state.db = localDb(defaults);
  const ready = await waitFor(
    () =>
      probe("docker", [
        "compose",
        "exec",
        "-T",
        "postgres",
        "pg_isready",
        "-U",
        state.db.user,
      ]).includes("accepting"),
    180_000,
  );
  if (!ready)
    fail(
      "local Postgres did not accept connections in 3 minutes",
      "check docker compose logs postgres, then up",
    );
  const exists = psql(
    { ...state.db, name: "postgres" },
    `select 1 from pg_database where datname = ${quote(state.db.name)}`,
  );
  if (!exists)
    logged("docker", [
      "compose",
      "exec",
      "-T",
      "postgres",
      "createdb",
      "-U",
      state.db.user,
      state.db.name,
    ]);

  const webPort = pickPort(await stickyWebPort(), WEB_RANGE);
  const apiPort = pickPort(API_RANGE[0] + (webPort % 100), API_RANGE);
  state.web = { port: webPort, origin: `http://127.0.0.1:${webPort}` };
  state.api = { port: apiPort, origin: `http://127.0.0.1:${apiPort}` };
  const env = apiEnv(defaults, state.db, state.web.origin);
  save();

  const migrate =
    "import sys; from alembic import command; from alembic.config import Config; " +
    "c = Config(sys.argv[1]); c.set_main_option('script_location', sys.argv[2]); " +
    "command.upgrade(c, 'head')";
  logged(
    "uv",
    [
      "run",
      "--project",
      API_DIR,
      "python",
      "-c",
      migrate,
      path.join(API_DIR, "alembic.ini"),
      path.join(API_DIR, "migrations"),
    ],
    { cwd: RUN_DIR, env },
  );
  logged("uv", ["run", "--project", API_DIR, "python", "-m", "app.seed"], {
    cwd: RUN_DIR,
    env,
  });

  state.api.proc = launch(
    "uv",
    [
      "run",
      "--project",
      API_DIR,
      "uvicorn",
      "app.main:app",
      "--app-dir",
      API_DIR,
      "--host",
      "127.0.0.1",
      "--port",
      `${apiPort}`,
      "--reload",
      "--reload-dir",
      path.join(API_DIR, "app"),
    ],
    { cwd: RUN_DIR, env },
  );
  save();
  const vite = path.join(
    path.dirname(webRequire.resolve("vite/package.json")),
    "bin/vite.js",
  );
  state.web.proc = launch(
    process.execPath,
    [
      vite,
      "dev",
      "--host",
      "127.0.0.1",
      "--port",
      `${webPort}`,
      "--strictPort",
    ],
    {
      cwd: WEB_DIR,
      env: cleanEnv({ VITE_API_URL: `${state.api.origin}/api/v1` }),
    },
  );
  save();

  const running = () =>
    (alive(state.api.proc.pid) && alive(state.web.proc.pid)) ||
    fail("the API or web server exited", `read ${LOG}`);
  const apiUp = await waitFor(
    async () =>
      running() &&
      (await httpStatus(`${state.api.origin}/api/v1/health`)) === 200,
    180_000,
  );
  if (!apiUp)
    fail(
      `${state.api.origin}/api/v1/health did not answer in 3 minutes`,
      `read ${LOG}`,
    );
  const fixture = await apiFixture(state.api.origin, seed);
  const webUp = await waitFor(
    async () =>
      running() && (await httpStatus(`${state.web.origin}/login`)) === 200,
    240_000,
  );
  if (!webUp)
    fail(
      `${state.web.origin}/login did not answer in 4 minutes`,
      `read ${LOG}`,
    );
  const served = await servedApiUrl(state.web.origin);
  if (served !== `${state.api.origin}/api/v1`) {
    fail(
      `the web app calls ${served ?? "an unknown API"}, not ${state.api.origin}`,
      `read ${LOG}`,
    );
  }
  state.phase = "ready";
  save();
  return {
    ok: true,
    web: state.web.origin,
    api: state.api.origin,
    database: state.db.name,
    services: state.services,
    fixture,
    log: LOG,
  };
}

function readyState() {
  const state = readState();
  if (!state) fail("nothing running for this worktree", "run up");
  if (state.phase !== "ready")
    fail(
      "up is still starting",
      "run up again: it waits for the one in progress",
    );
  return state;
}

async function doctor() {
  const state = readyState();
  const seed = loadSeed();
  const served = await servedApiUrl(state.web.origin);
  const health = await httpStatus(`${state.api.origin}/api/v1/health`);
  const running = compose(["ps", "--status", "running", "--services"]).split(
    "\n",
  );
  const apiDb = apiDatabaseUrl(state.api.proc.pid);
  const seedRow = running.includes("postgres")
    ? psql(
        state.db,
        `select to_char(u.created_at at time zone 'Asia/Manila', 'YYYY-MM-DD'),
       (select count(*) from patients p join clinics c on c.id = p.clinic_id where c.slug = ${quote(seed.clinicSlug)})
     from users u where u.email = ${quote(seed.emails.owner)} and u.is_active`,
      )
    : "";
  const [seededOn, patients] = seedRow.split("|");
  const serves = (side) =>
    owned(state[side].proc) &&
    listenerPids(state[side].port).some(
      (pid) => pgidOf(pid) === state[side].proc.pid,
    );
  const checks = [
    [
      "docker services",
      SERVICES.every((s) => running.includes(s)),
      `running: ${running.filter(Boolean).join(", ") || "none"}`,
    ],
    [
      "api process",
      serves("api"),
      `${state.api.origin}, pid ${state.api.proc.pid} started by up`,
    ],
    [
      "web process",
      serves("web"),
      `${state.web.origin}, pid ${state.web.proc.pid} started by up`,
    ],
    [
      "local database",
      isLoopbackUrl(apiDb) &&
        new URL(apiDb).pathname === `/${worktreeDbName(ROOT)}`,
      isLoopbackUrl(apiDb)
        ? `the API uses ${new URL(apiDb).pathname.slice(1)} on ${new URL(apiDb).host}`
        : "cannot read the API's DATABASE_URL: run down, then up",
    ],
    [
      "web calls our API",
      served === `${state.api.origin}/api/v1`,
      `served VITE_API_URL: ${served ?? "missing"}`,
    ],
    ["api answers", health === 200, `GET /api/v1/health -> ${health}`],
    [
      "seed",
      Boolean(seededOn) && Number(patients) > 0,
      seededOn
        ? `${seed.emails.owner}, ${patients} patients in ${seed.clinicName}`
        : "no seeded owner: run down, reset, up",
    ],
  ].map(([name, ok, detail]) => ({ name, ok, detail }));
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Manila",
  });
  const warnings = [];
  if (seededOn && seededOn !== today) {
    warnings.push(
      `seeded on ${seededOn}: "today" appointments are on that date; for today's: down, reset, up`,
    );
  }
  const now = head();
  if (now !== state.head)
    warnings.push(
      `HEAD moved from ${state.head} to ${now}: web and API reload code, but run down and up after a migration`,
    );
  const database = {
    name: state.db.name,
    psql: `docker compose exec -T postgres psql -U ${state.db.user} -d ${state.db.name}`,
  };
  return {
    ok: checks.every((c) => c.ok),
    web: state.web.origin,
    api: state.api.origin,
    database,
    head: now,
    seededOn,
    checks,
    warnings,
  };
}

async function down() {
  const state = readState();
  if (!state)
    return {
      ok: true,
      stopped: [],
      note: "nothing recorded for this worktree",
    };
  if (state.phase === "starting" && owned(state.up)) {
    process.kill(state.up.pid, "SIGTERM");
    const gone = await waitFor(() => !readState(), 300_000);
    if (!gone) fail(`up in pid ${state.up.pid} did not stop`, "run down again");
    return {
      ok: true,
      stopped: [{ name: "up", pid: state.up.pid, stopped: true }],
    };
  }
  const stopped = await stopRecorded(state);
  return {
    ok: true,
    stopped,
    kept: [
      `database ${state.db?.name}`,
      "shared Docker services",
      EVIDENCE_ROOT,
    ],
  };
}

async function reset(_command, _args, flags) {
  if (readState())
    fail("this worktree's stack is recorded as running", "run down first");
  const running = compose(["ps", "--status", "running", "--services"]);
  if (!running.split("\n").includes("postgres")) {
    fail(
      "local Postgres is not running",
      "run pnpm run dev:docker, then reset",
    );
  }
  fs.mkdirSync(RUN_DIR, { recursive: true });
  const db = localDb(apiDefaults());
  const exists = psql(
    { ...db, name: "postgres" },
    `select 1 from pg_database where datname = ${quote(db.name)}`,
  );
  if (flags["dry-run"]) {
    return {
      ok: true,
      dryRun: true,
      wouldDrop: exists ? db.name : null,
      note: "up recreates, migrates and seeds it",
    };
  }
  if (exists)
    logged("docker", [
      "compose",
      "exec",
      "-T",
      "postgres",
      "dropdb",
      "-U",
      db.user,
      db.name,
    ]);
  return {
    ok: true,
    dropped: exists ? db.name : null,
    note: "run up to recreate, migrate and seed it",
  };
}

async function startBrowser(state, chromium) {
  const portFile = path.join(PROFILE, "DevToolsActivePort");
  fs.rmSync(portFile, { force: true });
  const flags = [
    "--headless=new",
    "--remote-debugging-port=0",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    "--disable-background-timer-throttling",
    "--window-size=1280,900",
    `--user-data-dir=${PROFILE}`,
    "about:blank",
  ];
  state.browser = launch(chromium.executablePath(), flags, { cwd: DIR });
  writeState(state);
  const cdpPort = await waitFor(
    () =>
      fs.existsSync(portFile) &&
      Number(fs.readFileSync(portFile, "utf8").split("\n")[0]),
    20_000,
    250,
  );
  if (!cdpPort)
    fail("headless Chrome did not start", "run down, then try again");
  state.browser.cdpPort = cdpPort;
  writeState(state);
}

async function startWatcher(state) {
  fs.rmSync(WATCH_READY, { force: true });
  fs.rmSync(INFLIGHT_FILE, { force: true });
  state.watcher = launch(
    process.execPath,
    [
      path.join(SKILL, "watch-errors.mjs"),
      `${state.browser.cdpPort}`,
      ERRORS_FILE,
      WATCH_READY,
      INFLIGHT_FILE,
      path.join(WEB_DIR, "package.json"),
    ],
    { cwd: DIR },
  );
  writeState(state);
  if (!(await waitFor(() => fs.existsSync(WATCH_READY), 20_000, 250))) {
    fail("the console error watcher did not start", "run down, then try again");
  }
}

async function connect(state, ctx) {
  const { chromium } = webRequire("@playwright/test");
  const fresh = !owned(state.browser);
  if (fresh) {
    await stop("watcher", state.watcher);
    await startBrowser(state, chromium);
  }
  ctx.watched = fresh || owned(state.watcher);
  if (fresh || !owned(state.watcher)) await startWatcher(state);
  const browser = await chromium.connectOverCDP(
    `http://127.0.0.1:${state.browser.cdpPort}`,
  );
  const context = browser.contexts()[0];
  const page = context.pages()[0] ?? (await context.newPage());
  ctx.page = page;
  const width = state.width ?? 1280;
  await page.setViewportSize({ width, height: WIDTHS[width] });
  await page.emulateMedia({ colorScheme: state.theme ?? "light" });
  return page;
}

function assertOnApp(page, origin) {
  const url = page.url();
  if (!url.startsWith("http"))
    fail("no app page is open", "run login <user> or open <path>");
  if (!isSameOrigin(url, origin))
    fail(
      `the page is on ${new URL(url).origin}, not ${origin}`,
      "run open <path> to return",
    );
}

async function layoutSignature(page) {
  try {
    return await page.evaluate(async (selector) => {
      await document.fonts.ready;
      const moving = document.getAnimations().some((a) => {
        const timing = a.effect?.getTiming();
        return (
          a.playState === "running" &&
          timing?.iterations !== Infinity &&
          Number(timing?.duration) <= 2000
        );
      });
      const loading = [...document.querySelectorAll(selector)].some((el) =>
        el.checkVisibility(),
      );
      const { scrollHeight } = document.documentElement;
      return moving || loading
        ? null
        : `${location.href}|${scrollHeight}|${document.body.innerText.length}`;
    }, LOADING_SELECTOR);
  } catch {
    return null;
  }
}

const openRequests = () => blockingRequests(readInflight(INFLIGHT_FILE));

async function settle(page) {
  await page.waitForLoadState("load");
  for (let i = 0, stable = 0, last = null; i < 150; i++) {
    await page.waitForTimeout(100);
    const busy = openRequests().length > 0;
    const signature = busy ? null : await layoutSignature(page);
    stable = signature && signature === last ? stable + 1 : 0;
    if (stable >= 5) return true;
    last = signature;
  }
  return false;
}

async function locate(build, what) {
  for (const exact of [true, false]) {
    const visible = build(exact).filter({ visible: true });
    const count = await visible.count();
    if (count === 1) return visible;
    if (count > 1)
      fail(
        `${count} visible elements match ${what}`,
        "run snapshot; use a longer, unique name",
      );
  }
  fail(
    `no ${what} on this page`,
    "run snapshot to see roles and accessible names",
  );
}

async function signIn(page, origin, user) {
  const seed = loadSeed();
  const loginUrl = new URL("/login", origin).href;
  await page.goto(loginUrl, { waitUntil: "load" });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto(loginUrl, { waitUntil: "load" });
  await page.waitForFunction(
    () => {
      const form = document.querySelector("form");
      return (
        Boolean(form) &&
        Object.keys(form).some((key) => key.startsWith("__reactFiber"))
      );
    },
    null,
    { timeout: 60_000 },
  );
  await settle(page);
  await page.locator("input#email").fill(seed.emails[user]);
  await page.locator("input#password").fill(seed.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const left = await page
    .waitForFunction(() => location.pathname !== "/login", null, {
      timeout: 30_000,
    })
    .catch((error) => {
      if (error.name !== "TimeoutError") throw error;
      return null;
    });
  if (!left) {
    fail(
      `${user} could not sign in: still on /login`,
      "run screenshot to see the form error, then doctor",
    );
  }
  return seed.emails[user];
}

function defaultName(page) {
  const slug = new URL(page.url()).pathname
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (slug || "home").slice(0, 63).replace(/-+$/, "");
}

async function applyTheme(page, theme) {
  await page.emulateMedia({ colorScheme: theme });
  const stored = await page.evaluate(() => {
    const before = localStorage.getItem("dd-theme");
    localStorage.setItem("dd-theme", "system");
    return before;
  });
  if (themeNeedsReload(stored)) await page.reload({ waitUntil: "load" });
}

const pageTheme = (page) =>
  page.evaluate(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

async function screenshot(page, flags, theme) {
  const file = evidenceFile({
    root: EVIDENCE_ROOT,
    repoRoot: ROOT,
    pr: flags.pr,
    head: evidenceHead(head(), sh("git", ["status", "--porcelain"])),
    name: flags.name ?? defaultName(page),
    width: page.viewportSize().width,
    theme,
  });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const real = fs.realpathSync(path.dirname(file));
  if (
    !isInside(real, fs.realpathSync(EVIDENCE_ROOT)) ||
    isInside(real, fs.realpathSync(ROOT))
  ) {
    fail(
      `${real} resolves outside ${EVIDENCE_ROOT}`,
      "remove the symlink in the evidence folder",
    );
  }
  await page.screenshot({
    path: file,
    fullPage: Boolean(flags.full || flags.matrix),
  });
  return file;
}

async function drive(command, args, flags, ctx) {
  const state = readyState();
  const origin = state.web.origin;
  const page = await connect(state, ctx);
  const result = { ok: true };
  if (!ctx.watched)
    result.warning =
      "the error watcher was not running before this command; earlier errors are unknown";
  if (command === "open") {
    if (!isSameOrigin(args[0], origin))
      fail(
        `${args[0]} is not on ${origin}`,
        "open takes a path like /dashboard",
      );
    result.status = (
      await page.goto(new URL(args[0], origin).href, { waitUntil: "load" })
    )?.status();
  }
  if (command === "login") result.user = await signIn(page, origin, args[0]);
  assertOnApp(page, origin);
  let scope = page;
  if (flags.in) {
    const [role, name] = flags.in.split(/:(.*)/s);
    scope = await locate(
      (exact) => page.getByRole(role, { name, exact }),
      `${role} "${name}"`,
    );
  }
  if (command === "click") {
    const by = (exact) => scope.getByRole(args[0], { name: args[1], exact });
    await (
      await locate(by, `${args[0]} "${args[1]}"`)
    ).click({ timeout: 10_000 });
  }
  if (command === "fill") {
    const by = (exact) =>
      scope
        .getByLabel(args[0], { exact })
        .or(scope.getByPlaceholder(args[0], { exact }));
    await (
      await locate(by, `field "${args[0]}"`)
    ).fill(args[1], { timeout: 10_000 });
  }
  if (command === "press") await page.keyboard.press(args[0]);
  if (command === "screenshot") {
    if (!ctx.watched)
      fail(
        "the error watcher was not running, so errors before now are unknown and no screenshot was taken",
        "repeat the steps, then screenshot again",
      );
    const shots = flags.matrix
      ? SCREEN_MATRIX
      : [
          {
            width: flags.width ?? page.viewportSize().width,
            theme: flags.theme ?? state.theme ?? "light",
          },
        ];
    result.files = [];
    try {
      for (const shot of shots) await capture(shot);
    } catch (error) {
      result.files.forEach((file) => fs.rmSync(file, { force: true }));
      throw error;
    }
    if (flags.matrix) {
      await page.setViewportSize({
        width: state.width ?? 1280,
        height: WIDTHS[state.width ?? 1280],
      });
      await applyTheme(page, state.theme ?? "light");
    } else {
      writeState({ ...state, ...shots[0] });
    }
  } else {
    await settled();
  }
  if (command === "snapshot")
    result.snapshot = await page.locator("body").ariaSnapshot();
  result.title = await page.title();
  return result;

  async function settled() {
    result.settled = await settle(page);
    if (!result.settled) {
      const open = openRequests();
      result.pending = open.slice(0, 5).map((entry) => entry.url);
      if (!open.length)
        result.pending.push("loading indicator or moving layout");
    }
    assertOnApp(page, origin);
  }

  async function capture({ width, theme }) {
    await page.setViewportSize({ width, height: WIDTHS[width] });
    await applyTheme(page, theme);
    await settled();
    const at = `${width} ${theme}`;
    if (!result.settled)
      fail(
        `the page did not settle at ${at}, so no screenshot was kept`,
        "run wait-settle, then screenshot again",
      );
    if ((await pageTheme(page)) !== theme)
      fail(
        `the app did not switch to the ${theme} theme, so no screenshot was kept`,
        "run screenshot again; if it repeats, the app's theme handling changed",
      );
    const shot = await captureChecked({
      capture: () => screenshot(page, flags, theme),
      drain: drainErrors,
      remove: (file) => fs.rmSync(file, { force: true }),
      watching: () => owned(readState()?.watcher),
    });
    ctx.errors = [...(ctx.errors ?? []), ...shot.errors];
    if (shot.unwatched)
      fail(
        `the error watcher stopped at ${at}, so no screenshot was kept`,
        "repeat the steps, then screenshot again",
      );
    if (!shot.file)
      fail(
        `${shot.errors.length} browser or server error(s) ${shot.during ? "during the capture" : "since the last command"} at ${at}, so no screenshot was kept`,
        "read errors and fix the cause, then repeat the steps and screenshot again",
      );
    result.files.push(shot.file);
  }
}

async function main(argv) {
  let result;
  let command;
  const ctx = {};
  try {
    const parsed = parseArgs(argv);
    command = parsed.command;
    if (command === "help") {
      process.stdout.write(HELP);
      return 0;
    }
    const handler = { up, doctor, down, reset }[command] ?? drive;
    result = await handler(command, parsed.args, parsed.flags, ctx);
  } catch (error) {
    const message = stripVTControlCharacters(error.message).slice(0, 1500);
    result = {
      ok: false,
      error: message,
      hint: error.hint ?? "run control.mjs doctor",
    };
  }
  if (ctx.page) {
    result.url = ctx.page.url();
    result.viewport = ctx.page.viewportSize();
    result.errors = [...(ctx.errors ?? []), ...drainErrors()];
    if (command === "console") {
      result.clean = result.ok && ctx.watched && result.errors.length === 0;
      if (!ctx.watched) {
        Object.assign(result, {
          ok: false,
          error:
            "the error watcher was not running, so errors before now are unknown",
          hint: "repeat the steps, then run console",
        });
      }
    }
  }
  process.stdout.write(
    `${redact(JSON.stringify({ command, ...result }, null, 2))}\n`,
  );
  return result.ok ? 0 : 1;
}

function redact(text) {
  return seedCache
    ? text.replaceAll(seedCache.password, "[seed password]")
    : text;
}

function drainErrors() {
  const taken = `${ERRORS_FILE}.${process.pid}`;
  try {
    fs.renameSync(ERRORS_FILE, taken);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const entries = parseErrorLines(fs.readFileSync(taken, "utf8"));
  fs.rmSync(taken, { force: true });
  return entries;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === SELF) {
  main(process.argv.slice(2)).then((code) =>
    process.stdout.write("", () => process.exit(code)),
  );
}

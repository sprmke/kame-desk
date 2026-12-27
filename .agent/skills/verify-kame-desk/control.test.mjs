import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  evidenceFile,
  isLoopbackUrl,
  isOwned,
  isSameOrigin,
  parseArgs,
  portCandidates,
  seedConstants,
  worktreeDbName,
} from "./control.mjs";

const CONTROL = fileURLToPath(new URL("./control.mjs", import.meta.url));
const REPO = path.resolve(path.dirname(CONTROL), "../../..");
const run = (...argv) =>
  spawnSync(process.execPath, [CONTROL, ...argv], { encoding: "utf8" });

describe("parseArgs", () => {
  it("parses commands, arguments and flags", () => {
    assert.equal(parseArgs([]).command, "help");
    assert.equal(parseArgs(["--help"]).command, "help");
    assert.deepEqual(parseArgs(["click", "button", "Sign in"]), {
      command: "click",
      args: ["button", "Sign in"],
      flags: {},
    });
    assert.deepEqual(
      parseArgs([
        "screenshot",
        "--width",
        "375",
        "--full",
        "--name=patients",
        "--pr",
        "14",
      ]).flags,
      {
        width: 375,
        full: true,
        name: "patients",
        pr: "14",
      },
    );
    assert.deepEqual(parseArgs(["reset", "--dry-run"]).flags, {
      "dry-run": true,
    });
    assert.deepEqual(parseArgs(["login", "reception"]).args, ["reception"]);
  });

  it("treats everything after -- as literal arguments", () => {
    assert.deepEqual(parseArgs(["fill", "Search", "--", "--help"]).args, [
      "Search",
      "--help",
    ]);
    assert.deepEqual(parseArgs(["press", "--", "--"]).args, ["--"]);
  });

  it("shows help only for a real help flag", () => {
    assert.equal(parseArgs(["open", "--help"]).command, "help");
    assert.deepEqual(parseArgs(["fill", "Notes", "help"]).args, [
      "Notes",
      "help",
    ]);
    assert.equal(parseArgs(["fill", "Notes", "--", "--help"]).command, "fill");
  });

  for (const [argv, error] of [
    [["deploy"], /unknown command/],
    [["open", "/x", "--full"], /does not take --full/],
    [["click", "button"], /takes 2 argument/],
    [["up", "extra"], /takes 0 argument/],
    [["login", "demo@example.com"], /not a seeded user/],
    [["screenshot", "--width"], /--width needs a value/],
    [["screenshot", "--name", "--full"], /--name needs a value/],
    [["screenshot", "--name="], /--name needs a value/],
    [["screenshot", "--width", "1024"], /375, 768 or 1280/],
    [["screenshot", "--full=yes"], /takes no value/],
    [["screenshot", "--name", "../escape"], /--name must be/],
    [["screenshot", "--name", "Patients"], /--name must be/],
    [["screenshot", "--pr", "12abc"], /--pr must be/],
  ]) {
    it(`rejects ${JSON.stringify(argv)}`, () =>
      assert.throws(() => parseArgs(argv), error));
  }
});

describe("isSameOrigin", () => {
  const base = "http://127.0.0.1:3747";
  it("accepts paths and full URLs on the same origin", () => {
    assert.ok(isSameOrigin("/dashboard/patients?q=Maria", base));
    assert.ok(isSameOrigin("http://127.0.0.1:3747/login", base));
  });
  for (const target of [
    "//evil.example/x",
    "/\\evil.example/x",
    "http://127.0.0.1:37470/",
    "http://127.0.0.1:374/",
    "https://127.0.0.1:3747/",
    "http://127.0.0.1:3747@evil.example/",
    "http://localhost:3747/",
    "javascript:alert(1)",
    "http://[",
  ]) {
    it(`refuses ${target}`, () =>
      assert.equal(isSameOrigin(target, base), false));
  }
});

describe("isLoopbackUrl", () => {
  for (const url of [
    "http://127.0.0.1:8747/api/v1",
    "http://localhost:8100/api/v1",
    "http://[::1]:5432/",
    "postgresql+asyncpg://user:secret@127.0.0.1:5432/doctordesk",
    "redis://127.0.0.1:6379/0",
  ]) {
    it(`accepts ${url}`, () => assert.ok(isLoopbackUrl(url)));
  }
  for (const url of [
    "",
    "   ",
    undefined,
    null,
    "not a url",
    "/api/v1",
    "postgresql+asyncpg://user:secret@ep-quiet-sky.neon.tech/doctordesk",
    "https://api.kamedesk.example/api/v1",
    "http://localhost.evil.example/",
    "http://127.0.0.1.evil.example/",
  ]) {
    it(`refuses ${JSON.stringify(url)}`, () =>
      assert.equal(isLoopbackUrl(url), false));
  }
});

describe("evidenceFile", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "verify-kame-desk-"));
  const root = path.join(tmp, "evidence");
  const repoRoot = path.join(tmp, "repo");
  const shot = {
    root,
    repoRoot,
    head: "b4316d4639e3",
    name: "patients",
    width: 375,
  };

  it("names the file by repo, PR, head, name and width", () => {
    assert.equal(
      evidenceFile({ ...shot, pr: "14" }),
      path.join(root, "kame-desk-14/b4316d4639e3/patients-375.png"),
    );
    assert.equal(
      evidenceFile(shot),
      path.join(root, "kame-desk-local/b4316d4639e3/patients-375.png"),
    );
  });
  it("refuses names that leave the evidence folder", () => {
    assert.throws(
      () => evidenceFile({ ...shot, name: "../../escape" }),
      /not a valid screenshot name/,
    );
    assert.throws(() => evidenceFile({ ...shot, head: "../../.." }), /outside/);
  });
  it("refuses an evidence folder inside the worktree", () => {
    assert.throws(
      () =>
        evidenceFile({ ...shot, root: path.join(repoRoot, ".local/shots") }),
      /inside the worktree/,
    );
    assert.throws(
      () => evidenceFile({ ...shot, root: repoRoot }),
      /inside the worktree/,
    );
  });
});

describe("isOwned", () => {
  const record = {
    pid: 4242,
    start: "Mon Dec 21 06:23:08 2026",
    cwd: "/w/apps/web",
  };
  it("needs the same start time and folder", () => {
    assert.ok(isOwned(record, { start: record.start, cwd: record.cwd }));
    assert.equal(
      isOwned(record, { start: "Mon Dec 21 07:00:00 2026", cwd: record.cwd }),
      false,
    );
    assert.equal(
      isOwned(record, { start: record.start, cwd: "/other/apps/web" }),
      false,
    );
    assert.equal(isOwned(record, { start: "", cwd: undefined }), false);
    assert.equal(isOwned({ pid: 4242 }, { start: "", cwd: undefined }), false);
    assert.equal(
      isOwned(null, { start: record.start, cwd: record.cwd }),
      false,
    );
  });
});

describe("seedConstants", () => {
  it("reads the seed users and password from the API seed source", () => {
    const text = fs.readFileSync(
      path.join(REPO, "apps/api/app/seed/constants.py"),
      "utf8",
    );
    const seed = seedConstants(text);
    assert.ok(seed.password.length > 0);
    assert.ok(text.includes(`DEMO_PASSWORD = "${seed.password}"`));
    assert.deepEqual(Object.keys(seed.emails), ["owner", "reception", "admin"]);
    assert.ok(
      Object.values(seed.emails).every((email) =>
        email.endsWith("@example.com"),
      ),
    );
    assert.ok(seed.clinicName && seed.clinicSlug && seed.patient);
  });
  it("fails loudly when the seed renames a constant", () => {
    assert.throws(
      () => seedConstants('CLINIC_NAME = "x"\n'),
      /DEMO_PASSWORD is missing/,
    );
  });
});

describe("ports and database", () => {
  it("tries the sticky port first, then the whole range", () => {
    const fromSticky = portCandidates(3747, [3700, 3799]);
    assert.equal(fromSticky[0], 3747);
    assert.equal(fromSticky[1], 3748);
    assert.equal(fromSticky.length, 100);
    const fromPrimary = portCandidates(3100, [3700, 3799]);
    assert.deepEqual(fromPrimary.slice(0, 3), [3100, 3700, 3701]);
    assert.equal(fromPrimary.length, 101);
  });
  it("gives each worktree its own database name", () => {
    assert.match(
      worktreeDbName("/a/kame-desk"),
      /^doctordesk_wt_[0-9a-f]{10}$/,
    );
    assert.equal(
      worktreeDbName("/a/kame-desk"),
      worktreeDbName("/a/kame-desk"),
    );
    assert.notEqual(
      worktreeDbName("/a/kame-desk"),
      worktreeDbName("/b/kame-desk"),
    );
  });
});

describe("CLI", () => {
  it("exits 0 on --help and 1 with a JSON error on a bad command", () => {
    const help = run("--help");
    assert.equal(help.status, 0);
    assert.match(
      help.stdout,
      /Usage: node \.agent\/skills\/verify-kame-desk\/control\.mjs/,
    );
    const bad = run("deploy");
    assert.equal(bad.status, 1);
    assert.equal(JSON.parse(bad.stdout).ok, false);
  });
});

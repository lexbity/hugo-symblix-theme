#!/usr/bin/env node
// Release gate for SYMBLIX-THEMES-001 Phase 3 (FR-4/FR-12, D-6, T-4, R-7).
//
// Modes:
//   node scripts/release-check.mjs vX.Y.Z            pre-tag readiness (on main)
//   node scripts/release-check.mjs vX.Y.Z --notes    print CHANGELOG notes only
//   node scripts/release-check.mjs --verify-tag vX.Y.Z  verify a pushed tag's tree
//
// This script NEVER tags, pushes, or writes files. Tagging/pushing is a
// human step after a fully green pre-tag run (see CONTRIBUTING.md §Releasing).
//
// Exit codes: 0 = all checks pass, 1 = named failures, 2 = environment
// problem (git missing / not a repo).

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function git(args, { allowFail = false } = {}) {
  const res = spawnSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    timeout: 120_000,
  });
  if (res.error?.code === "ENOENT") {
    console.error("release-check: git not found on PATH.");
    process.exit(2);
  }
  if (res.status !== 0 && !allowFail) return null;
  return { status: res.status, out: (res.stdout ?? "") + (res.stderr ?? "") };
}

function gitOut(args, opts) {
  return git(args, opts)?.out.trim() ?? null;
}

function check(label, condition, message) {
  if (condition) {
    console.log(`  PASS ${label}: ${message}`);
  } else {
    failures.push(`${label}: ${message}`);
    console.log(`  FAIL ${label}: ${message}`);
  }
}

function parseVersion(arg) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(arg ?? "");
  return m ? { tag: arg, bare: `${m[1]}.${m[2]}.${m[3]}` } : null;
}

// IHDR dimension reader — duplicated from scripts/capture-theme-images.mjs
// by design: release-check stays a stand-alone script (spec Phase 3).
function pngDimsFromBuffer(buf) {
  if (!buf || buf.length < 24) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function changelogNotes(bare) {
  const text = readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8");
  const start = text.indexOf(`## [${bare}]`);
  if (start === -1) return null;
  const rest = text.slice(start);
  const next = rest.slice(1).search(/\n## \[/);
  const section = next === -1 ? rest : rest.slice(0, next + 1);
  // Strip link-reference definitions from the tail of the section.
  return section.replace(/^\[[^\]]+\]:\s.*$/gm, "").trim() + "\n";
}

function themeTomlValues(text) {
  const get = (key) => text.match(new RegExp(`^${key}\\s*=\\s*"([^"]*)"`, "m"))?.[1];
  const tagsLine = text.match(/^tags\s*=\s*\[([^\]]*)\]/m)?.[1] ?? "";
  const tags = [...tagsLine.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
  return {
    name: get("name"),
    license: get("license"),
    demosite: get("demosite"),
    minVersion: get("min_version"),
    tags,
  };
}

function summaryAndExit(mode) {
  if (failures.length > 0) {
    console.error(`\nrelease-check (${mode}): ${failures.length} FAILURE(S):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`\nrelease-check (${mode}): all checks passed.`);
}

function preTag(version) {
  const { tag, bare } = version;

  // --- git state: release only from a clean, current main (D-6) ---
  const status = gitOut(["status", "--porcelain"]);
  check("git", status !== null && status === "", "working tree is clean (git status --porcelain empty)");
  const branch = gitOut(["branch", "--show-current"]);
  check("git", branch === "main", `current branch is main (got "${branch ?? "detached/unknown"}")`);
  const head = gitOut(["rev-parse", "HEAD"]);
  const originMain = gitOut(["rev-parse", "origin/main"]);
  check(
    "git",
    head !== null && head === originMain,
    "HEAD == origin/main (release tree is the published main)",
  );
  const localTag = gitOut(["tag", "--list", tag]);
  check("git", localTag === "", `tag ${tag} does not already exist locally`);
  const remote = git(["ls-remote", "--tags", "origin", tag], { allowFail: true });
  check(
    "git",
    remote !== null && remote.out.trim() === "",
    `tag ${tag} does not already exist on origin`,
  );

  // --- listing metadata contract (D-4) ---
  const themeToml = readFileSync(join(repoRoot, "theme.toml"), "utf8");
  const t = themeTomlValues(themeToml);
  check("theme.toml", t.name === "Symblix", 'name = "Symblix"');
  check("theme.toml", t.license === "MIT", 'license = "MIT"');
  check(
    "theme.toml",
    t.demosite === "https://symblix.lexbytes.org/",
    "demosite = https://symblix.lexbytes.org/",
  );
  check(
    "theme.toml",
    JSON.stringify(t.tags) === JSON.stringify(["dark mode", "docs", "multilingual"]),
    `tags are exactly the whitelist-surviving set (got ${t.tags.join(", ")})`,
  );
  check("theme.toml", !/example\.com/.test(themeToml), "no example.com placeholder remains");

  const rootConfig = readFileSync(join(repoRoot, "hugo.toml"), "utf8");
  const declaredMin = rootConfig.match(
    /\[module\.hugoVersion\][\s\S]*?min\s*=\s*"([^"]+)"/,
  )?.[1];
  check(
    "hugoVersion",
    declaredMin !== undefined && declaredMin === t.minVersion,
    `hugo.toml [module.hugoVersion] min (${declaredMin}) matches theme.toml min_version (${t.minVersion})`,
  );

  // --- listing imagery (FR-3, dimensions + tripwires as in capture script) ---
  const images = [
    { file: "screenshot.png", width: 1500, height: 1000, minBytes: 50 * 1024 },
    { file: "tn.png", width: 900, height: 600, minBytes: 20 * 1024 },
  ];
  for (const img of images) {
    const p = join(repoRoot, "images", img.file);
    check("images", existsSync(p), `images/${img.file} exists`);
    if (!existsSync(p)) continue;
    const dims = pngDimsFromBuffer(readFileSync(p));
    check(
      "images",
      dims?.width === img.width && dims?.height === img.height,
      `images/${img.file} is ${img.width}x${img.height} (got ${dims?.width}x${dims?.height})`,
    );
    check(
      "images",
      statSync(p).size >= img.minBytes,
      `images/${img.file} is at least ${img.minBytes / 1024} KiB`,
    );
  }

  // --- tree hygiene (T-4): builder/consumers redistribute this tree ---
  const tracked = (gitOut(["ls-files"]) ?? "").split("\n").filter(Boolean);
  const forbidden =
    /^(node_modules|devdocs|test-results|public|resources|\.zcode)\// ||
    /(^|\/)node_modules\//;
  const bad = tracked.filter((p) => forbidden.test(p) || p.startsWith("exampleSite/public/") || p.startsWith("exampleSite/resources/"));
  check(
    "tree",
    bad.length === 0,
    bad.length === 0
      ? "no tracked build/scratch paths (node_modules, devdocs, public, resources, test-results)"
      : `forbidden tracked paths: ${bad.slice(0, 5).join(", ")}`,
  );

  const overLimit = tracked
    .map((p) => ({ p, size: existsSync(join(repoRoot, p)) ? statSync(join(repoRoot, p)).size : 0 }))
    .filter(({ p, size }) => size > 2 * 1024 * 1024)
    .filter(
      ({ p }) =>
        !p.startsWith("static/fonts/") && !p.startsWith("assets/js/vendor/three/"),
    );
  check(
    "tree",
    overLimit.length === 0,
    overLimit.length === 0
      ? "no tracked file over 2 MiB outside fonts/three.js allowlist"
      : `oversized tracked files: ${overLimit.map((o) => `${o.p} (${o.size} bytes)`).join(", ")}`,
  );

  // --- changelog carries this version ---
  const notes = existsSync(join(repoRoot, "CHANGELOG.md"))
    ? changelogNotes(bare)
    : null;
  check(
    "changelog",
    notes !== null && notes.length > 0,
    `CHANGELOG.md has a ## [${bare}] section`,
  );
  const changelogText = existsSync(join(repoRoot, "CHANGELOG.md"))
    ? readFileSync(join(repoRoot, "CHANGELOG.md"), "utf8")
    : "";
  check(
    "changelog",
    /^## \[Unreleased\]/m.test(changelogText),
    "CHANGELOG.md keeps an [Unreleased] head section",
  );

  summaryAndExit(`pre-tag ${tag}`);
  console.log("\n--- release notes (CHANGELOG section, verbatim) ---\n" + notes);
}

function verifyTag(version) {
  const { tag } = version;
  const type = gitOut(["cat-file", "-t", tag]);
  check("tag", type === "tag", `${tag} exists and is annotated (cat-file type: ${type ?? "missing"})`);

  const tree = (gitOut(["ls-tree", "-r", "--name-only", tag]) ?? "")
    .split("\n")
    .filter(Boolean);
  for (const required of [
    "images/screenshot.png",
    "images/tn.png",
    "theme.toml",
    "hugo.toml",
    "CHANGELOG.md",
  ]) {
    check("tree", tree.includes(required), `tagged tree contains ${required}`);
  }
  const forbidden = tree.filter(
    (p) => p.startsWith("node_modules/") || p.startsWith("devdocs/") || p.startsWith("public/"),
  );
  check(
    "tree",
    forbidden.length === 0,
    forbidden.length === 0
      ? "tagged tree carries no node_modules/devdocs/public"
      : `forbidden paths in tagged tree: ${forbidden.slice(0, 5).join(", ")}`,
  );

  const tagTheme = git(["show", `${tag}:theme.toml`], { allowFail: true });
  const t = tagTheme ? themeTomlValues(tagTheme.out) : {};
  check("tag", t.name === "Symblix", "tagged theme.toml name = Symblix");
  check(
    "tag",
    t.demosite === "https://symblix.lexbytes.org/",
    "tagged theme.toml demosite is the live demo",
  );

  for (const [file, w, h] of [
    ["images/screenshot.png", 1500, 1000],
    ["images/tn.png", 900, 600],
  ]) {
    let buf = null;
    try {
      buf = execFileSync("git", ["cat-file", "blob", `${tag}:${file}`], {
        cwd: repoRoot,
        maxBuffer: 16 * 1024 * 1024,
      });
    } catch {
      buf = null;
    }
    const dims = buf ? pngDimsFromBuffer(buf) : null;
    check(
      "tag",
      dims?.width === w && dims?.height === h,
      `tagged ${file} is ${w}x${h} (got ${dims?.width}x${dims?.height})`,
    );
  }

  const tagCommit = gitOut(["rev-list", "-n", "1", tag]);
  const originMain = gitOut(["rev-parse", "origin/main"]);
  check(
    "tag",
    tagCommit !== null && tagCommit === originMain,
    "tagged commit == origin/main (release points at the published main head)",
  );

  const remote = git(["ls-remote", "--tags", "origin", tag], { allowFail: true });
  check(
    "remote",
    remote !== null && remote.out.includes(tag),
    `origin advertises ${tag} (git ls-remote --tags)`,
  );

  summaryAndExit(`verify-tag ${tag}`);
}

function main() {
  const args = process.argv.slice(2);
  const notesMode = args.includes("--notes");
  const verifyMode = args.includes("--verify-tag");
  const versionArg = args.find((a) => !a.startsWith("--"));
  const version = parseVersion(versionArg);
  if (!version) {
    console.error(
      "usage: node scripts/release-check.mjs [--verify-tag] vX.Y.Z [--notes]",
    );
    process.exit(2);
  }

  if (git(["rev-parse", "--is-inside-work-tree"]) === null) {
    console.error("release-check: not inside a git work tree.");
    process.exit(2);
  }

  if (notesMode && !verifyMode) {
    const notes = changelogNotes(version.bare);
    if (!notes) {
      console.error(`release-check: no ## [${version.bare}] section in CHANGELOG.md`);
      process.exit(1);
    }
    process.stdout.write(notes);
    return;
  }

  if (verifyMode) verifyTag(version);
  else preTag(version);
}

main();

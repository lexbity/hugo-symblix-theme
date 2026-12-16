#!/usr/bin/env node
// One-theme themes.gohugo.io preflight (SYMBLIX-THEMES-001 Phase 2, FR-11).
//
// Copies the builder snapshot in devdocs/ to a temp dir, trims themes.txt to
// Symblix alone, wires the local theme tree in via a go.mod `replace` to a
// staged scratch copy (the published remote has no tag yet — Phase 3 — and
// the builder resolves the *remote* module; staging makes the preflight
// test builder logic against the tree that will be tagged), seeds a stub
// GitHub-repo cache, runs the real builder build, and asserts the generated
// listing front matter + copied imagery.
//
// ⚠️ The seeded githubrepos.json FABRICATES star/creation metadata for this
// local run only. It lives in the temp copy, is never committed, and asserts
// nothing about the real GitHub numbers (builder reads those itself upstream).
//
// The devdocs/ original is only ever READ. Set SYMBLIX_PREFLIGHT_KEEP=1 to
// keep the temp dir for inspection (path printed).
//
// Exit codes: 0 = all assertions pass, 1 = assertion failures (named),
// 2 = environment problem (builder snapshot / go / hugo missing).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MODULE_PATH = "github.com/lexbity/hugo-symblix-theme";
const SLUG = "hugo-symblix-theme";
const EXPECTED_TAGS = ["dark mode", "docs", "multilingual"];
const EXPECTED_MIN_HUGO = "0.166.0";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const builderSrc = join(repoRoot, "devdocs", "hugoThemesSiteBuilder-main");
const builderBuildRel = join("cmd", "hugothemesitebuilder", "build");

const SKIP_NAMES = new Set([
  ".git",
  ".zcode",
  "devdocs",
  "node_modules",
  "public",
  "resources",
  "test-results",
  ".hugo_build.lock",
]);

const failures = [];
const env = { ...process.env };
delete env.HUGO_PARAMS_DOCS_TAILWINDSOURCE;

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function check(label, condition, message) {
  if (condition) {
    console.log(`  PASS ${label}: ${message}`);
  } else {
    failures.push(`${label}: ${message}`);
    console.log(`  FAIL ${label}: ${message}`);
  }
}

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    env,
    timeout: 600_000,
  });
  if (res.error?.code === "ENOENT") {
    console.error(
      `preflight: "${cmd}" not found on PATH — Go and Hugo (extended) are required.`,
    );
    process.exit(2);
  }
  return { status: res.status ?? 1, out: `${res.stdout ?? ""}${res.stderr ?? ""}` };
}

// Same staging rules as scripts/verify-consumers.mjs: never follow symlinks
// (exampleSite/themes/hugo-theme-symblix -> ../.. recurses), skip junk dirs.
function copyTree(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const from = join(src, entry.name);
    if (lstatSync(from).isSymbolicLink()) continue;
    const to = join(dst, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) cpSync(from, to);
  }
}

function stageThemeCopy(stageDir) {
  copyTree(repoRoot, stageDir);
  // Synthesized module file for the scratch copy only (theme ships none).
  writeFileSync(join(stageDir, "go.mod"), `module ${MODULE_PATH}\n\ngo 1.23\n`);
}

// Builder IsBadURL equivalent for our two URLs (badhosts.txt: "<ip> <host>").
function isBadlisted(url, badhostsPath) {
  let host;
  try {
    host = new URL(url).host.toLowerCase();
  } catch {
    return true;
  }
  const hosts = new Set(
    readFileSync(badhostsPath, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"))
      .map((l) => l.split(/\s+/)[1]?.toLowerCase())
      .filter(Boolean),
  );
  return hosts.has(host) || hosts.has(host.replace(/^www\./, ""));
}

// Minimal front-matter reader for the builder's yaml.v2 output: top-level
// scalars, the tags block list, and indented meta/hugoVersion entries.
function parseFrontMatter(text) {
  const fm = text.replace(/^---\n/, "").split(/^---$/m)[0];
  const top = {};
  const tags = [];
  let section = null;
  for (const line of fm.split("\n")) {
    // yaml.v2 emits top-level list items at column 0 (`tags:\n- docs`).
    const tagItem = line.match(/^\s*-\s+(.+)$/);
    if (section === "tags" && tagItem) {
      tags.push(tagItem[1].trim().replace(/^["']|["']$/g, ""));
      continue;
    }
    const key = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (key) {
      section = key[1];
      top[key[1]] = key[2].trim();
    }
  }
  return { fm, top, tags };
}

const ABORT = new Error("abort-to-summary");

function main() {
  if (!existsSync(builderSrc)) {
    console.error(
      `preflight: builder snapshot not found at ${builderSrc}.\n` +
        "Clone https://github.com/gohugoio/hugoThemesSiteBuilder there (devdocs/ is git-ignored scratch; the script never clones or writes into it).",
    );
    process.exit(2);
  }

  // Preconditions on the repo itself (fail fast, named).
  for (const name of ["screenshot.png", "tn.png"]) {
    const p = join(repoRoot, "images", name);
    check(
      "images",
      existsSync(p),
      `images/${name} exists (run node scripts/capture-theme-images.mjs)`,
    );
  }
  const themeToml = readFileSync(join(repoRoot, "theme.toml"), "utf8");
  const rootConfig = readFileSync(join(repoRoot, "hugo.toml"), "utf8");
  check(
    "hugoVersion",
    new RegExp(`\\[module\\.hugoVersion\\][\\s\\S]*?min\\s*=\\s*"${EXPECTED_MIN_HUGO.replace(/\./g, "\\.")}"`).test(rootConfig),
    `root hugo.toml declares [module.hugoVersion] min = "${EXPECTED_MIN_HUGO}"`,
  );

  const tmp = mkdtempSync(join(tmpdir(), "symblix-preflight-"));
  const keep = process.env.SYMBLIX_PREFLIGHT_KEEP === "1";
  console.log(`preflight: scratch dir ${tmp}${keep ? " (kept)" : ""}`);
  try {
    // 1) Stage the theme and pre-seed the builder module with a replace to it.
    const stageDir = join(tmp, "theme-stage");
    stageThemeCopy(stageDir);

    // 2) Copy the builder; trim themes.txt to Symblix alone.
    const builderDir = join(tmp, "builder");
    copyTree(builderSrc, builderDir);
    writeFileSync(join(builderDir, "themes.txt"), `${MODULE_PATH}\n`);

    const buildDir = join(builderDir, builderBuildRel);
    writeFileSync(
      join(buildDir, "go.mod"),
      [
        "module github.com/gohugoio/hugoThemesSiteBuilder/cmd/hugothemesitebuilder/build",
        "",
        "go 1.23",
        "",
        `require ${MODULE_PATH} v0.0.0`,
        "",
        `replace ${MODULE_PATH} => ${stageDir}`,
        "",
      ].join("\n"),
    );
    rmSync(join(buildDir, "go.sum"), { force: true });

    // 3) Seed the GitHub-repo cache stub (local scaffolding only — see header).
    mkdirSync(join(buildDir, "cache"), { recursive: true });
    writeFileSync(
      join(buildDir, "cache", "githubrepos.json"),
      JSON.stringify(
        {
          [MODULE_PATH]: {
            id: 0,
            created_at: "2026-10-06T19:28:04Z",
            updated_at: "2026-10-06T19:28:04Z",
            name: SLUG,
            description: "",
            html_url: `https://github.com/lexbity/hugo-symblix-theme`,
            stargazers_count: 0,
          },
        },
        null,
        2,
      ),
    );

    // 4) Badlist expectations for the two URLs the builder checks.
    const badhosts = join(buildDir, "badhosts.txt");
    check(
      "urls",
      !isBadlisted("https://symblix.lexbytes.org/", badhosts),
      "demosite host not in builder badhosts.txt",
    );
    check(
      "urls",
      !isBadlisted("https://github.com/lexbity/hugo-symblix-theme", badhosts),
      "homepage host not in builder badhosts.txt",
    );

    // 5) Run the real builder (canonical invocation: cwd = cmd/hugothemesitebuilder).
    // NOT -skipSiteBuild: that flag returns before writeThemesContent, i.e.
    // before any listing content is generated. The full run generates
    // content/themes/<slug>/ in the build dir and returns; building the
    // builder's own Hugo site afterwards is build.sh's job, not needed here.
    const res = run(
      "go",
      ["run", ".", "build"],
      join(builderDir, "cmd", "hugothemesitebuilder"),
    );
    check("builder", res.status === 0, "builder build exits 0");
    if (res.status !== 0) {
      console.log(res.out.split("\n").slice(-25).join("\n"));
      throw ABORT;
    }

    // 6) Read the generated listing entry and assert FR-11 fields.
    const generatedDir = join(buildDir, "site", "content", "themes", SLUG);
    const indexPath = join(generatedDir, "index.md");
    check("slug", existsSync(indexPath), `generated content/themes/${SLUG}/index.md exists`);
    if (!existsSync(indexPath)) throw ABORT;
    const text = readFileSync(indexPath, "utf8");
    const { fm, top, tags } = parseFrontMatter(text);
    console.log("--- generated front matter ---\n" + fm.trim() + "\n---");

    check("slug", top.slug === SLUG, `front matter slug is "${SLUG}"`);
    check("title", top.title === "Symblix", `front matter title is "Symblix" (theme.toml name)`);
    check(
      "tags",
      JSON.stringify([...tags].sort()) === JSON.stringify([...EXPECTED_TAGS].sort()),
      `tags after builder normalization are {${EXPECTED_TAGS.join(", ")}} (got {${tags.join(", ")}})`,
    );
    check(
      "meta",
      fm.includes("no-JavaScript baseline"),
      "description carries the no-JavaScript baseline claim",
    );
    check(
      "meta",
      (top.modulePath ?? "").trim() === MODULE_PATH,
      `modulePath is ${MODULE_PATH}`,
    );
    check(
      "meta",
      (top.htmlURL ?? "").trim() === "https://github.com/lexbity/hugo-symblix-theme",
      "htmlURL resolves to the GitHub repo",
    );
    check(
      "meta",
      fm.includes("demosite: https://symblix.lexbytes.org/"),
      "meta.demosite is the live demo (Demo button renders)",
    );
    check("meta", fm.includes("license: MIT"), "meta.license is MIT");
    check(
      "meta",
      fm.includes("name: Prestin Liu"),
      "meta.author.name is Prestin Liu (OQ-1 aligned with LICENSE)",
    );
    check(
      "meta",
      !fm.includes("hasn't been updated") && !fm.includes("blocked or non-existing"),
      "no themeWarnings attached (not old, no bad URLs)",
    );
    check("meta", top.draft === "false", "listing is not drafted by the old-theme check");

    // hugoVersion: Hugo 0.172 `config mounts` emits no hugoVersion field for
    // any theme (Phase 1 errata), so the generated value is expected blank;
    // fail only if it carries a WRONG non-empty minimum. The declaration
    // itself was asserted above against root hugo.toml.
    const hvMatch = fm.match(/hugoVersion:\s*\{[^}]*min:\s*"?([^",}]*)"?/) ??
      fm.match(/hugoVersion:[\s\S]{0,120}?min:\s*"?([^"\n,}]*)/);
    const hvMin = hvMatch ? hvMatch[1].trim() : "";
    check(
      "hugoVersion",
      hvMin === "" || hvMin === EXPECTED_MIN_HUGO,
      `front matter hugoVersion.min is "" (Hugo 0.172 mounts omission, upstream-wide) or "${EXPECTED_MIN_HUGO}" — got "${hvMin}"`,
    );

    // 7) Imagery: copied bytes must hash-equal the repo PNGs and differ from
    // the builder placeholders (the silent-fallback failure mode, B-2).
    const pairs = [
      ["tn.png", "tn-featured.png"],
      ["screenshot.png", "screenshot.png"],
    ];
    for (const [repoFile, genFile] of pairs) {
      const repoPath = join(repoRoot, "images", repoFile);
      const genPath = join(generatedDir, genFile);
      const placeholderPath = join(buildDir, "site", "static", "placeholders", repoFile);
      check("images", existsSync(genPath), `builder copied ${genFile}`);
      if (!existsSync(genPath) || !existsSync(repoPath)) continue;
      check(
        "images",
        sha256(genPath) === sha256(repoPath),
        `${genFile} hash-equals repo images/${repoFile}`,
      );
      if (existsSync(placeholderPath)) {
        check(
          "images",
          sha256(genPath) !== sha256(placeholderPath),
          `${genFile} is not the builder placeholder`,
        );
      }
    }

    // theme.toml sanity mirror of the two values the builder reads raw.
    check("meta", themeToml.includes('name = "Symblix"'), 'theme.toml name = "Symblix"');
  } catch (err) {
    if (err !== ABORT) throw err;
  } finally {
    if (!keep) rmSync(tmp, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\npreflight: ${failures.length} FAILURE(S):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("\npreflight: all listing assertions passed.");
}

main();

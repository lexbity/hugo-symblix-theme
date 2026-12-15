#!/usr/bin/env node
// Verify the two documented installation methods against minimal consumer
// sites (SYMBLIX-THEMES-001 Phase 1, FR-6 / D-8 / NFR-1 / NFR-7).
//
// Each fixture in tests/fixtures/consumer-{module,themes}/ is copied to a
// temp dir, wired to the local theme tree, and built with
// `hugo --panicOnWarning`. The fixtures carry NO [security.exec] config:
// the default (pre-built CSS) path must work under Hugo's default policy.
//
// Module fixture wire-up: `go mod edit -replace` requires a go.mod in the
// replacement directory, and this theme deliberately ships none (spec NG-6;
// Hugo synthesizes one only for proxy-downloaded modules). The script
// therefore stages a scratch copy of the repo in the temp dir, drops a
// synthesized go.mod into the COPY only, and replaces to the copy. The
// committed repo and fixtures are never modified. Symlinks are not followed
// when staging (exampleSite/themes/hugo-theme-symblix -> ../.. would recurse).
//
// Zero dependencies. Exit codes: 0 = all assertions pass, 1 = assertion
// failures (each named), 2 = environment problem (hugo/go missing).

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MODULE_PATH = "github.com/lexbity/hugo-symblix-theme";
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixturesRoot = join(repoRoot, "tests", "fixtures");

// Names never copied when staging the theme: VCS, build junk, this spec's
// scratch dir, and generated output. Matched at any depth.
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
// The Tailwind-source mode is opt-in dev tooling; consumer fixtures must
// prove the default pre-built path even if the caller's shell enables it.
delete env.HUGO_PARAMS_DOCS_TAILWINDSOURCE;

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    env,
    timeout: 180_000,
  });
  if (res.error?.code === "ENOENT") {
    console.error(
      `environment: "${cmd}" not found on PATH. Consumer verification needs Hugo (extended) and Go: ${res.error.message}`,
    );
    process.exit(2);
  }
  return {
    status: res.status ?? 1,
    out: `${res.stdout ?? ""}${res.stderr ?? ""}`,
  };
}

function check(label, condition, message) {
  if (condition) {
    console.log(`  PASS ${label}: ${message}`);
  } else {
    failures.push(`${label}: ${message}`);
    console.log(`  FAIL ${label}: ${message}`);
  }
}

// Recursive copy that never follows symlinks and skips SKIP_NAMES at any depth.
function copyTree(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const from = join(src, entry.name);
    if (lstatSync(from).isSymbolicLink()) continue;
    const to = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      cpSync(from, to);
    }
  }
}

function tail(text, lines = 12) {
  return text.trim().split("\n").slice(-lines).join("\n");
}

function assertBuildOutputs(workDir, label) {
  const pagePath = join(workDir, "public/en/docs/latest/getting-started/index.html");
  check(
    label,
    existsSync(pagePath),
    "en/docs/latest/getting-started/index.html exists",
  );
  const html = existsSync(pagePath) ? readFileSync(pagePath, "utf8") : "";
  check(
    label,
    html.includes("Fixture marker: getting-started-rendered"),
    "getting-started page contains the fixture marker sentence",
  );
  check(
    label,
    html.includes("Fixture note marker"),
    "getting-started page renders the note shortcode body",
  );
  check(
    label,
    html.includes("/en/docs/latest/getting-started/"),
    "getting-started page links to itself (sidebar renders, auto nav)",
  );

  const indexPath = join(workDir, "public/en/search-index.json");
  check(label, existsSync(indexPath), "en/search-index.json exists");
  let indexOk = false;
  if (existsSync(indexPath)) {
    try {
      const parsed = JSON.parse(readFileSync(indexPath, "utf8"));
      indexOk =
        Array.isArray(parsed) &&
        parsed.length >= 1 &&
        JSON.stringify(parsed).includes("getting-started");
    } catch {
      indexOk = false;
    }
  }
  check(
    label,
    indexOk,
    "en/search-index.json parses as a non-empty array containing getting-started",
  );

  check(
    label,
    existsSync(join(workDir, "public/en/404.html")),
    "en/404.html exists",
  );
}

function assertNoSecurityConfig(fixtureName) {
  const config = readFileSync(join(fixturesRoot, fixtureName, "hugo.toml"), "utf8");
  check(
    fixtureName,
    !/\[security/.test(config),
    "fixture hugo.toml declares no [security.exec] (default-policy path, NFR-7)",
  );
}

function buildSite(workDir, label) {
  const res = run("hugo", ["--panicOnWarning", "--cleanDestinationDir"], workDir);
  check(label, res.status === 0, "hugo --panicOnWarning exits 0");
  if (res.status !== 0) {
    console.log(`--- ${label} hugo output (tail) ---\n${tail(res.out)}`);
  }
  return res.status === 0;
}

function stageThemeCopy(stageDir) {
  copyTree(repoRoot, stageDir);
  // Synthesized module file for the scratch copy only (see header comment).
  writeFileSync(
    join(stageDir, "go.mod"),
    `module ${MODULE_PATH}\n\ngo 1.23\n`,
  );
}

// FR-2 behavioral proof: Hugo must READ [module.hugoVersion] from the theme.
// Temporarily raise the staged copy's min above any real Hugo, then require
// `hugo mod graph` to warn that this module is not compatible. Restores the
// staged file afterwards. (A plain descriptor grep cannot prove Hugo parses
// the placement; note `hugo build` itself only warns, hence mod graph.)
function assertHugoVersionDeclaration(stageDir, workDir) {
  const label = "consumer-module";
  const themeConfig = join(stageDir, "hugo.toml");
  const original = readFileSync(themeConfig, "utf8");
  const raised = original.replace('min = "0.166.0"', 'min = "999.0.0"');
  check(
    label,
    raised !== original,
    'staged theme hugo.toml contains min = "0.166.0" under [module.hugoVersion]',
  );
  if (raised === original) return;
  try {
    writeFileSync(themeConfig, raised);
    const res = run("hugo", ["mod", "graph"], workDir);
    check(
      label,
      res.out.includes("not compatible") && res.out.includes(MODULE_PATH),
      "hugo mod graph warns the module is incompatible when min is raised to 999.0.0 (declaration is parsed)",
    );
  } finally {
    writeFileSync(themeConfig, original);
  }
}

function main() {
  const tmp = mkdtempSync(join(tmpdir(), "symblix-consumers-"));
  console.log(`verify-consumers: scratch dir ${tmp}`);
  try {
    // --- consumer-module -------------------------------------------------
    console.log("consumer-module:");
    assertNoSecurityConfig("consumer-module");
    const stageDir = join(tmp, "theme-stage");
    stageThemeCopy(stageDir);
    const moduleWork = join(tmp, "consumer-module");
    copyTree(join(fixturesRoot, "consumer-module"), moduleWork);

    let res = run("hugo", ["mod", "init", "example.org/consumer-module"], moduleWork);
    check("consumer-module", res.status === 0, "hugo mod init exits 0");
    if (res.status === 0) {
      res = run(
        "go",
        ["mod", "edit", `-replace=${MODULE_PATH}=${stageDir}`],
        moduleWork,
      );
      check("consumer-module", res.status === 0, "go mod edit -replace exits 0");
    }
    if (res.status === 0) {
      res = run("hugo", ["mod", "tidy"], moduleWork);
      check("consumer-module", res.status === 0, "hugo mod tidy exits 0");
      if (res.status !== 0) console.log(tail(res.out));
    }
    if (res.status === 0) {
      if (buildSite(moduleWork, "consumer-module")) {
        assertBuildOutputs(moduleWork, "consumer-module");
      }
      assertHugoVersionDeclaration(stageDir, moduleWork);
    }

    // --- consumer-themes -------------------------------------------------
    console.log("consumer-themes:");
    assertNoSecurityConfig("consumer-themes");
    const themesWork = join(tmp, "consumer-themes");
    copyTree(join(fixturesRoot, "consumer-themes"), themesWork);
    mkdirSync(join(themesWork, "themes"), { recursive: true });
    symlinkSync(repoRoot, join(themesWork, "themes/hugo-theme-symblix"), "dir");
    if (buildSite(themesWork, "consumer-themes")) {
      assertBuildOutputs(themesWork, "consumer-themes");
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error(`\nverify-consumers: ${failures.length} FAILURE(S):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("\nverify-consumers: all consumer checks passed.");
}

main();

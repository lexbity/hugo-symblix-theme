#!/usr/bin/env node
// Documentation coverage gate (SYMBLIX-THEMES-001 Phase 6, FR-10/D-9).
//
// Proves the registry in scripts/docgen/registry.json and the real surface
// stay in sync, in both directions:
//   - site params: every `site.Params.*` chain extracted from layouts/**
//     has a registry entry covering it, and every registry entry is used.
//     Parent/child granularity is allowed (e.g. the extracted `docs.theme`
//     is covered by `docs.theme.preset` entries and vice versa).
//   - front matter: every key used in exampleSite/content/en/** is in the
//     registry (or the Hugo built-in allowlist), and every non-Hugo-core
//     registry key is actually read via `.Params.<key>` in layouts/**.
//   - data files: each registry file's token is referenced from layouts/**.
//   - partials: each registry partial path exists in the theme.
//
// Extraction is shared with the docgen tooling via scripts/docgen/extract.mjs.
// Registry DEFAULTS are not verified here (recorded residual risk R-4; each
// default cites its template source for spot-checks).
//
// Exit codes: 0 = full coverage, 1 = named failures grouped by kind,
// 2 = environment problem.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  extractContentFrontMatter,
  extractSiteParams,
  readLayoutsText,
} from "./docgen/extract.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const registry = JSON.parse(
  readFileSync(join(here, "docgen", "registry.json"), "utf8"),
);

// Hugo-owned front-matter keys that need no registry entry to be legal:
// the spec's allowlist plus `type`/`params` (both Hugo page fields that
// example content legitimately uses).
const HUGO_BUILTIN_KEYS = new Set([
  "title", "description", "weight", "date", "layout", "expiryDate",
  "draft", "aliases", "headless", "build", "url", "slug", "type", "params",
]);

const groups = {
  "site params (templates -> registry)": [],
  "site params (registry -> templates)": [],
  "front matter (content -> registry)": [],
  "front matter (registry -> templates)": [],
  "data files": [],
  partials: [],
};

const fail = (group, msg) => groups[group].push(msg);

function main() {
  const layoutsDir = join(repoRoot, "layouts");
  for (const p of [layoutsDir, join(repoRoot, "scripts", "docgen", "registry.json")]) {
    if (!existsSync(p)) {
      console.error(`check-doc-coverage: missing ${p}`);
      process.exit(2);
    }
  }
  const layoutsText = readLayoutsText(layoutsDir);

  // --- site params, both directions ---
  const extracted = extractSiteParams(layoutsDir);
  const registered = registry.siteParams.map((e) => e.name);
  const covers = (reg, ext) => reg === ext || reg.startsWith(ext + ".");
  for (const ext of extracted) {
    if (!registered.some((r) => covers(r, ext))) {
      fail("site params (templates -> registry)", `layouts use site.Params.${ext} but registry.json has no entry covering it`);
    }
  }
  for (const reg of registered) {
    const used = extracted.some((e) => covers(reg, e) || e.startsWith(reg + "."));
    if (!used) {
      fail("site params (registry -> templates)", `registry entry params.${reg} is not read by any template`);
    }
  }

  // --- front matter ---
  const fmNames = new Set(registry.frontMatter.map((e) => e.name));
  const contentUsage = extractContentFrontMatter(
    join(repoRoot, "exampleSite", "content", "en"),
  );
  for (const [key, files] of contentUsage) {
    const top = key.split(".")[0];
    // Covered by an exact entry, a parent entry, a child entry (the bare
    // `nav` map is covered by `nav.title`/`nav.hidden`), or a Hugo built-in.
    const covered =
      fmNames.has(key) ||
      fmNames.has(top) ||
      [...fmNames].some((n) => n.startsWith(key + ".")) ||
      HUGO_BUILTIN_KEYS.has(key) ||
      HUGO_BUILTIN_KEYS.has(top);
    if (covered) {
      continue;
    }
    fail(
      "front matter (content -> registry)",
      `content uses front-matter key "${key}" (${files.length} file(s), first: ${files[0].replace(repoRoot + "/", "")}) with no registry entry`,
    );
  }
  for (const entry of registry.frontMatter) {
    if (entry.origin === "hugo") continue;
    const pattern = new RegExp(`\\.Params\\.${entry.name.replace(/\./g, "\\.")}\\b`);
    if (!pattern.test(layoutsText)) {
      fail(
        "front matter (registry -> templates)",
        `registry key "${entry.name}" is never read via .Params.${entry.name} in layouts/**`,
      );
    }
  }

  // --- data files referenced from templates ---
  const dataTokens = {
    docs_versions: "docs_versions",
    docs_nav: "docs_nav",
    docs_presets: "docs_presets",
    "scenes/<id>": "scenes",
  };
  for (const f of registry.dataFiles) {
    const token = dataTokens[f.name] ?? f.name;
    if (!layoutsText.includes(token)) {
      fail("data files", `registry data file "${f.file}" token "${token}" never referenced in layouts/**`);
    }
  }

  // --- partials exist ---
  for (const p of registry.partials) {
    if (!existsSync(join(repoRoot, p.path))) {
      fail("partials", `registry partial ${p.name} -> ${p.path} does not exist`);
    }
  }

  // --- report ---
  let total = 0;
  for (const [group, msgs] of Object.entries(groups)) {
    if (msgs.length === 0) {
      console.log(`PASS ${group}`);
    } else {
      total += msgs.length;
      console.log(`FAIL ${group}:`);
      for (const m of msgs) console.log(`  - ${m}`);
    }
  }
  if (total > 0) {
    console.error(`\ncheck-doc-coverage: ${total} coverage failure(s).`);
    process.exit(1);
  }
  console.log(
    `\ncheck-doc-coverage: registry covers ${extracted.length} extracted site params, ${contentUsage.size} content front-matter keys, ${registry.dataFiles.length} data files, ${registry.partials.length} partials.`,
  );
}

main();

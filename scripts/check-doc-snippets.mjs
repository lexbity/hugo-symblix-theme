#!/usr/bin/env node
// Snippet-sync gate (SYMBLIX-THEMES-001 Phase 5, FR-8): the TOML config
// blocks in installation.md / getting-started.md / README.md must stay in
// sync with the consumer fixtures in tests/fixtures/, which CI builds.
//
// Rules (spec Phase 5, "How to implement"):
// - The checker compares CONTRACT LINES, not whole files.
// - Each block is classified by its nearest preceding `##` heading:
//   "Method A" (or README's "Install (Hugo Module)") blocks must use the
//   Hugo Module import and must NOT set `theme =`; "Method B" blocks must
//   set `theme = "hugo-theme-symblix"` and must NOT import the module.
// - Every full-config block (has baseURL + [params.docs]) must carry the
//   contract lines: [outputs] SearchIndex and contentDir for the language.
// - Every non-empty line of both fixture hugo.toml files must appear
//   verbatim in installation.md.
// Non-config TOML snippets (e.g. front-matter fragments, chrome snippets
// without baseURL) are not full-config blocks and are skipped by design.
//
// Exit codes: 0 = in sync, 1 = named failures, 2 = environment problem.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MODULE_PATH = "github.com/lexbity/hugo-symblix-theme";

const DOCS = [
  "exampleSite/content/en/docs/latest/installation.md",
  "exampleSite/content/en/docs/latest/getting-started.md",
  "README.md",
];
const FIXTURES = [
  "tests/fixtures/consumer-module/hugo.toml",
  "tests/fixtures/consumer-themes/hugo.toml",
];

const failures = [];

function fail(where, message) {
  failures.push(`${where}: ${message}`);
  console.log(`  FAIL ${where}: ${message}`);
}

// Extract fenced ```toml blocks with their nearest preceding ## heading.
function extractBlocks(text, relPath) {
  const blocks = [];
  const lines = text.split("\n");
  let heading = "(none)";
  let inBlock = false;
  let buf = [];
  let startLine = 0;
  lines.forEach((line, i) => {
    if (!inBlock && line.startsWith("## ")) heading = line.trim();
    if (line.startsWith("```")) {
      if (!inBlock && line.trim() === "```toml") {
        inBlock = true;
        buf = [];
        startLine = i + 1;
      } else if (inBlock) {
        inBlock = false;
        blocks.push({
          where: `${relPath}:${startLine}`,
          heading,
          body: buf.join("\n"),
        });
      }
    } else if (inBlock) {
      buf.push(line);
    }
  });
  return blocks;
}

function classify(block) {
  const h = block.heading;
  if (/^## Method A\b/.test(h) || /^## Install \(Hugo Module\)/.test(h)) return "A";
  if (/^## Method B\b/.test(h)) return "B";
  return "other";
}

function isFullConfig(body) {
  return /^baseURL\s*=/m.test(body) && /\[params\.docs\]/.test(body);
}

function checkBlocks(relPath, blocks) {
  for (const block of blocks) {
    const { where, body } = block;
    const method = classify(block);
    if (!isFullConfig(body)) continue; // snippet fragment, not a site config

    const lines = body.split("\n").map((l) => l.trim());
    if (!lines.includes('home = ["HTML", "RSS", "SearchIndex"]')) {
      fail(where, `[${method}] missing contract line: home = ["HTML", "RSS", "SearchIndex"] under [outputs] (search index would not publish)`);
    }
    if (!lines.some((l) => /^contentDir\s*=\s*"content\/en"$/.test(l))) {
      fail(where, `[${method}] missing contract line: contentDir = "content/en" ([languages] block; without it URLs double-prefix)`);
    }

    if (method === "A") {
      if (/^\s*theme\s*=/m.test(body)) {
        fail(where, "[A] sets theme = … — Method A must not mix theme= with a [module] import");
      }
      if (!body.includes(`[[module.imports]]`) || !body.includes(`path = "${MODULE_PATH}"`)) {
        fail(where, `[A] missing module import for ${MODULE_PATH}`);
      }
    }
    if (method === "B") {
      if (!/^\s*theme\s*=\s*"hugo-theme-symblix"/m.test(body)) {
        fail(where, '[B] missing required line: theme = "hugo-theme-symblix"');
      }
      if (body.includes("[[module.imports]]")) {
        fail(where, "[B] contains [[module.imports]] — Method B must not mix a module import with theme=");
      }
    }
  }
}

function checkFixtureVerbatim(installationText) {
  const docLines = new Set(installationText.split("\n").map((l) => l.trimEnd()));
  for (const fixture of FIXTURES) {
    const text = readFileSync(join(repoRoot, fixture), "utf8");
    for (const rawLine of text.split("\n")) {
      const line = rawLine.trimEnd();
      if (!line.trim()) continue;
      if (!docLines.has(line)) {
        fail(
          "exampleSite/content/en/docs/latest/installation.md",
          `fixture line missing verbatim (from ${fixture}): ${line}`,
        );
      }
    }
  }
}

function main() {
  for (const rel of [...DOCS, ...FIXTURES]) {
    if (!existsSync(join(repoRoot, rel))) {
      console.error(`check-doc-snippets: missing ${rel}`);
      process.exit(2);
    }
  }

  let totalBlocks = 0;
  for (const rel of DOCS) {
    const text = readFileSync(join(repoRoot, rel), "utf8");
    const blocks = extractBlocks(text, rel);
    totalBlocks += blocks.length;
    checkBlocks(rel, blocks);
    console.log(`checked ${rel}: ${blocks.length} toml block(s)`);
  }

  checkFixtureVerbatim(
    readFileSync(join(repoRoot, DOCS[0]), "utf8"),
  );

  if (failures.length > 0) {
    console.error(`\ncheck-doc-snippets: ${failures.length} FAILURE(S):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(
    `\ncheck-doc-snippets: all ${totalBlocks} toml blocks in sync with fixtures.`,
  );
}

main();

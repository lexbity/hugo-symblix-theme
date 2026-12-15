#!/usr/bin/env node
// Generate reference tables from scripts/docgen/registry.json into the
// example-site docs (SYMBLIX-THEMES-001 Phase 6, FR-9/D-3).
//
// Generated regions are delimited by:
//   <!-- docgen:<section>:start --> ... <!-- docgen:<section>:end -->
// Hand-edits inside a region are overwritten by a normal run and detected
// by --check. Output is deterministic: stable sort by name, LF, no timestamps.
//
// Usage:
//   node scripts/docgen/generate.mjs           rewrite regions in place
//   node scripts/docgen/generate.mjs --check   exit 1 if any region drifts
//
// Exit codes: 0 = ok/in sync, 1 = drift or missing markers, 2 = environment.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const registry = JSON.parse(readFileSync(join(here, "registry.json"), "utf8"));

const TARGETS = [
  { file: "exampleSite/content/en/docs/latest/configuration.md", sections: ["siteParams"] },
  { file: "exampleSite/content/en/docs/latest/front-matter.md", sections: ["frontMatter"] },
  { file: "exampleSite/content/en/docs/latest/data-files.md", sections: ["dataFiles"] },
  {
    file: "exampleSite/content/en/docs/latest/customization.md",
    sections: ["cssImports", "cssTokens", "partials"],
  },
  {
    file: "exampleSite/content/en/docs/latest/components/shortcode-reference.md",
    sections: [
      "shortcodeMaster",
      ...(registry.shortcodes ?? []).map((s) => `shortcode:${s.name}`),
    ],
  },
];

const esc = (s) => String(s ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
const req = (b) => (b ? "yes" : "—");
const dflt = (v) => (v === null || v === undefined || v === "" ? "—" : esc(v));

function table(headers, rows) {
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows,
  ].join("\n");
}

const renderers = {
  siteParams() {
    const rows = [...registry.siteParams]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (e) =>
          `| \`params.${esc(e.name)}\` | ${esc(e.type)} | ${dflt(e.default)} | ${req(e.required)} | ${esc(e.description)} |`,
      );
    return table(["Parameter", "Type", "Default", "Required", "Description"], rows);
  },
  frontMatter() {
    const rows = [...registry.frontMatter]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (e) =>
          `| \`${esc(e.name)}\` | ${esc(e.type)} | ${dflt(e.default)} | ${req(e.required)} | ${esc(e.description)} |`,
      );
    return table(["Key", "Type", "Default", "Required", "Description"], rows);
  },
  dataFiles() {
    const parts = [];
    for (const f of registry.dataFiles) {
      parts.push(`### \`${f.file}\``);
      parts.push(esc(f.description));
      const rows = f.fields.map(
        (e) =>
          `| \`${esc(e.name)}\` | ${esc(e.type)} | ${req(e.required)} | ${esc(e.description)} |`,
      );
      parts.push(table(["Field", "Type", "Required", "Description"], rows));
      parts.push("");
    }
    return parts.join("\n").trimEnd();
  },
  shortcodeMaster() {
    const rows = [...registry.shortcodes]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((s) => {
        const required = s.params.filter((p) => p.required).map((p) => `\`${esc(p.name)}\``);
        if (s.innerContent === "required") required.push("inner content");
        return `| [\`${esc(s.name)}\`](#${esc(s.name)}) | ${esc(s.family)} | ${esc(s.innerContent)} | ${required.length ? required.join(", ") : "—"} |`;
      });
    return table(
      ["Shortcode", "Family", "Inner content", "Required"],
      rows,
    );
  },
  shortcode(name) {
    const s = registry.shortcodes.find((x) => x.name === name);
    if (!s) throw new Error(`unknown shortcode section: ${name}`);
    const innerLine =
      s.innerContent === "none"
        ? "Inner content: **none** — this shortcode renders from its parameters only."
        : `Inner content: **${s.innerContent}** — see the example above.`;
    if (s.params.length === 0) {
      return `${innerLine}\n\n_No parameters._`;
    }
    const rows = [...s.params]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (p) =>
          `| \`${esc(p.name)}\` | ${esc(p.type)} | ${dflt(p.default)} | ${req(p.required)} | ${esc(p.description)} |`,
      );
    return `${innerLine}\n\n${table(["Parameter", "Type", "Default", "Required", "Description"], rows)}`;
  },
  cssImports() {
    const css = readFileSync(join(repoRoot, "assets/css/input.css"), "utf8");
    const lines = css
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("@import") || l.startsWith("@source"));
    return "```css\n" + lines.join("\n") + "\n```";
  },
  cssTokens() {
    const files = ["assets/css/theme.css", "assets/css/presets.css"];
    const definedIn = new Map();
    for (const f of files) {
      const text = readFileSync(join(repoRoot, f), "utf8");
      for (const m of text.matchAll(/^\s*(--docs-[a-z0-9-]+)\s*:/gm)) {
        if (!definedIn.has(m[1])) definedIn.set(m[1], new Set());
        definedIn.get(m[1]).add(f.split("/").pop());
      }
    }
    const descriptions = registry.cssTokenDescriptions ?? {};
    const rows = [...definedIn.keys()]
      .sort()
      .map(
        (name) =>
          `| \`${name}\` | ${[...definedIn.get(name)].sort().join(", ")} | ${esc(descriptions[name] ?? "—")} |`,
      );
    return table(["Custom property", "Defined in", "Description"], rows);
  },
  partials() {
    const rows = [...registry.partials]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(
        (e) =>
          `| \`partials/${esc(e.name)}\` | \`layouts/partials/${esc(e.path.replace(/^layouts\/partials\//, ""))}\` | ${esc(e.description)} |`,
      );
    return table(["Partial", "Override at", "Description"], rows);
  },
};

function region(text, section, file) {
  const start = `<!-- docgen:${section}:start -->`;
  const end = `<!-- docgen:${section}:end -->`;
  const s = text.indexOf(start);
  const e = text.indexOf(end);
  if (s === -1 || e === -1 || e < s) return null;
  return { start: s + start.length, end: e, content: text.slice(s + start.length, e), startMark: start, endMark: end };
}

function main() {
  const checkOnly = process.argv.includes("--check");
  let drift = 0;

  for (const target of TARGETS) {
    const path = join(repoRoot, target.file);
    let text;
    try {
      text = readFileSync(path, "utf8");
    } catch {
      console.error(`docgen: target not found: ${target.file} (create the page with markers first)`);
      process.exit(2);
    }
    for (const section of target.sections) {
      const r = region(text, section, target.file);
      if (!r) {
        console.error(`docgen: FAIL ${target.file}: missing markers for section "${section}"`);
        drift++;
        continue;
      }
      const render = section.startsWith("shortcode:")
        ? () => renderers.shortcode(section.slice("shortcode:".length))
        : () => renderers[section]();
      const rendered = `\n${render()}\n`;
      if (r.content !== rendered) {
        if (checkOnly) {
          console.error(`docgen: FAIL ${target.file}: section "${section}" is out of sync with registry.json (run: node scripts/docgen/generate.mjs)`);
          drift++;
        } else {
          text = text.slice(0, r.start) + rendered + text.slice(r.end);
          console.log(`docgen: regenerated "${section}" in ${target.file}`);
        }
      } else if (!checkOnly) {
        console.log(`docgen: "${section}" in ${target.file} already in sync`);
      }
    }
    if (!checkOnly) writeFileSync(path, text);
  }

  if (drift > 0) process.exit(1);
  console.log(checkOnly ? "docgen: all generated regions in sync." : "docgen: done.");
}

main();

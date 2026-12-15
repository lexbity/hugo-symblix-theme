// Shared extraction logic for the docgen coverage checker
// (scripts/check-doc-coverage.mjs). One extractor, no duplicated regexes
// (spec D-9). The generator (generate.mjs) is registry -> markdown and does
// not need extraction; Phase 7 will add shortcode extraction here.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export function walkFiles(dir, ext) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(p, ext));
    else if (entry.isFile() && (!ext || entry.name.endsWith(ext))) out.push(p);
  }
  return out;
}

// Every `site.Params.<path>` chain used in layouts/** (Hugo lowercases keys).
// All layout files count, not just .html: .json/.xml templates (search
// index, sitemap) read params too.
export function extractSiteParams(layoutsDir) {
  const found = new Set();
  for (const file of walkFiles(layoutsDir)) {
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(/site\.Params\.([a-zA-Z0-9_.]+)/g)) {
      found.add(m[1]);
    }
    for (const m of text.matchAll(/\$site\.Params\.([a-zA-Z0-9_.]+)/g)) {
      found.add(m[1]);
    }
  }
  return [...found].sort();
}

// Front-matter keys used in a content tree: top-level keys plus one level of
// nesting (`nav = { title = "x" }` -> `nav.title`; `[table]` headers prefix).
export function extractContentFrontMatter(contentDir) {
  const usage = new Map(); // key -> [files]
  const add = (key, file) => {
    if (!usage.has(key)) usage.set(key, []);
    usage.get(key).push(file);
  };

  for (const file of walkFiles(contentDir, ".md")) {
    const text = readFileSync(file, "utf8");
    if (!text.startsWith("+++")) continue;
    const fm = text.slice(3).split("+++")[0];
    let table = "";
    for (const rawLine of fm.split("\n")) {
      const line = rawLine.trim();
      const tableHeader = line.match(/^\[([A-Za-z0-9_.-]+)\]/);
      if (tableHeader) {
        table = tableHeader[1];
        continue;
      }
      const kv = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.*)$/);
      if (!kv) continue;
      const [, key, value] = kv;
      const full = table ? `${table}.${key}` : key;
      add(full, file);
      // Inline map value: nav = { title = "x", hidden = true }
      const inline = value.match(/^\{(.*)\}$/);
      if (inline) {
        for (const inner of inline[1].matchAll(/([A-Za-z0-9_-]+)\s*=/g)) {
          add(`${full}.${inner[1]}`, file);
        }
      }
    }
  }
  return usage;
}

// Shortcode templates: name -> { file, text, gets:Set<string>, errorfLines:[] }.
// `gets` are the literal `.Get "name"` parameters (positional `.Get 0` is
// deliberately not a literal and is documented per-shortcode in the registry).
export function extractShortcodes(shortcodesDir) {
  const out = new Map();
  for (const file of walkFiles(shortcodesDir, ".html")) {
    const text = readFileSync(file, "utf8");
    const gets = new Set();
    for (const m of text.matchAll(/\.Get\s+"([^"]+)"/g)) gets.add(m[1]);
    const errorfLines = text
      .split("\n")
      .filter((l) => l.includes("errorf") || l.includes("warnf"));
    const name = file.split("/").pop().replace(/\.html$/, "");
    out.set(name, { file, text, gets, errorfLines });
  }
  return out;
}

export function readLayoutsText(layoutsDir) {
  return walkFiles(layoutsDir)
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
}

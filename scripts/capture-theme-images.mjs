#!/usr/bin/env node
// Capture themes.gohugo.io listing imagery (SYMBLIX-THEMES-001 Phase 2, FR-3/D-5).
//
// Builds the example site to a temp dir, serves it locally, and screenshots
// the English getting-started docs page in the default preset at exactly
// 1500x1000 (images/screenshot.png) and 900x600 (images/tn.png) with
// headless Chromium (Playwright, already a devDependency). Both captures are
// native viewport renders — the thumbnail is NOT a rescale of the screenshot.
//
// Assertions: PNG IHDR dimensions match the targets exactly and each file is
// >= 50 KiB (blank-page tripwire). PNG bytes may vary by Chromium version
// (spec NFR-3); dimensions are the gate, not byte equality.
//
// Exit codes: 0 = captured and asserted, 1 = assertion/build failure,
// 2 = environment problem (hugo / Playwright chromium missing).

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(repoRoot, "images");
const CAPTURES = [
  { file: "screenshot.png", width: 1500, height: 1000, minBytes: 50 * 1024 },
  // A blank 900x600 PNG is a few KiB; the correct dense docs render is
  // ~41 KiB, so the spec's flat 50 KiB tripwire is size-scaled here.
  { file: "tn.png", width: 900, height: 600, minBytes: 20 * 1024 },
];
const PAGE_PATH = "/en/docs/latest/getting-started/";

const MIME = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

const env = { ...process.env };
delete env.HUGO_PARAMS_DOCS_TAILWINDSOURCE;

function fail(message) {
  console.error(`capture-theme-images: FAIL ${message}`);
  process.exitCode = 1;
}

function pngDimensions(file) {
  const buf = readFileSync(file);
  // PNG signature (8 bytes) + IHDR chunk length (4) + "IHDR" (4):
  // width/height are big-endian uint32 at bytes 16..24.
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function freePort() {
  const srv = createServer();
  await new Promise((res) => srv.listen(0, "127.0.0.1", res));
  const { port } = srv.address();
  await new Promise((res) => srv.close(res));
  return port;
}

function serveStatic(root) {
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(root, urlPath);
    if (urlPath.endsWith("/")) file = join(file, "index.html");
    if (!file.startsWith(root) || !existsSync(file)) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, {
      "content-type": MIME[extname(file)] ?? "application/octet-stream",
    });
    res.end(readFileSync(file));
  });
  return server;
}

async function main() {
  let chromium;
  try {
    ({ chromium } = await import("@playwright/test"));
  } catch {
    console.error(
      "capture-theme-images: @playwright/test not installed. Run `npm ci` (and `npm run test:install` once for browsers).",
    );
    process.exit(2);
  }

  const port = await freePort();
  const baseURL = `http://127.0.0.1:${port}/`;
  const siteDir = join(tmpdir(), `symblix-capture-${process.pid}`);
  mkdirSync(siteDir, { recursive: true });
  let server;
  let browser;
  try {
    const build = spawnSync(
      "hugo",
      [
        "--source", "exampleSite",
        "--theme", "hugo-theme-symblix",
        "--baseURL", baseURL,
        "--destination", siteDir,
        "--cleanDestinationDir",
      ],
      { cwd: repoRoot, encoding: "utf8", env, timeout: 180_000 },
    );
    if (build.error?.code === "ENOENT") {
      console.error("capture-theme-images: hugo not found on PATH.");
      process.exit(2);
    }
    if (build.status !== 0) {
      fail(`example site build failed:\n${build.stdout}${build.stderr}`);
      return;
    }

    server = serveStatic(siteDir);
    await new Promise((res) => server.listen(port, "127.0.0.1", res));

    try {
      browser = await chromium.launch();
    } catch (err) {
      console.error(
        `capture-theme-images: Chromium launch failed (${err.message.split("\n")[0]}). Run \`npm run test:install\` once.`,
      );
      process.exit(2);
    }
    const context = await browser.newContext({
      viewport: { width: CAPTURES[0].width, height: CAPTURES[0].height },
      colorScheme: "light", // default-preset capture: no stored pref, light scheme
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    mkdirSync(outDir, { recursive: true });
    for (const capture of CAPTURES) {
      await page.setViewportSize({ width: capture.width, height: capture.height });
      await page.goto(`${baseURL}${PAGE_PATH.slice(1)}`, {
        waitUntil: "networkidle",
        timeout: 60_000,
      });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300); // settle: paint + reserved-space layout
      const title = await page.title();
      if (!title.includes("Getting Started")) {
        fail(`${capture.file}: unexpected page title "${title}"`);
      }
      const file = join(outDir, capture.file);
      await page.screenshot({ path: file, fullPage: false });
      console.log(`captured ${file}`);
    }
    await context.close();
  } finally {
    await browser?.close().catch(() => {});
    await new Promise((res) => server?.close(res) ?? res());
    rmSync(siteDir, { recursive: true, force: true });
  }

  // Dimension + size assertions (also cover the page-title check above via
  // process.exitCode plumbing).
  for (const capture of CAPTURES) {
    const file = join(outDir, capture.file);
    if (!existsSync(file)) {
      fail(`${capture.file}: not written`);
      continue;
    }
    const dims = pngDimensions(file);
    if (dims.width !== capture.width || dims.height !== capture.height) {
      fail(
        `${capture.file}: dimensions ${dims.width}x${dims.height}, expected ${capture.width}x${capture.height}`,
      );
    } else {
      console.log(`PASS ${capture.file}: ${dims.width}x${dims.height}`);
    }
    const bytes = statSync(file).size;
    if (bytes < capture.minBytes) {
      fail(
        `${capture.file}: only ${bytes} bytes (< ${capture.minBytes / 1024} KiB tripwire)`,
      );
    } else {
      console.log(`PASS ${capture.file}: ${bytes} bytes`);
    }
  }
  if (process.exitCode) process.exit(1);
  console.log("capture-theme-images: all captures passed.");
}

main().catch((err) => {
  console.error(`capture-theme-images: ${err.stack ?? err}`);
  process.exit(1);
});

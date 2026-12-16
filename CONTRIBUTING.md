# Contributing to Symblix

## Prerequisites

- Hugo (extended) ≥ 0.166.0 — see `theme.toml` `min_version` / root
  `hugo.toml` `[module.hugoVersion]`; CI brackets that floor against the
  current stable Hugo.
- Go (required for Hugo Module consumers and for
  `scripts/verify-consumers.mjs` / `scripts/preflight-themes-site.mjs`).
- Node.js 22+ (`npm ci` for Tailwind source builds, diagrams, and tests;
  locked dependencies require ≥22.12).

## Development loop

```bash
npm ci
npm run check            # diagrams + example site build with --panicOnWarning
npm run verify:consumers # minimal consumer fixtures (module + themes/ installs)
npm test                 # Playwright suite (npm run test:install once)
```

The example site (`exampleSite/`) is both the demo and the test surface; it
consumes the theme through the `exampleSite/themes/hugo-theme-symblix`
symlink. A plain `hugo` build of a consumer site needs no Node toolchain:
the theme ships pre-built CSS.

## Releasing

Releases are immutable annotated semver tags on `main`. The themes.gohugo.io
builder resolves the latest release tag, and listing expiry runs 18 months
from the last version — **re-tag at least annually, even for docs-only
changes** (a patch tag counts). Never move, delete, or force-push a tag; a
bad release is superseded by a new patch release.

1. On a clean, green `main` (`HEAD == origin/main`), move the `CHANGELOG.md`
   `[Unreleased]` section to `## [X.Y.Z] - <date>` and link it at the bottom.
2. Run the release gate and read the extracted release notes:

   ```bash
   node scripts/release-check.mjs vX.Y.Z            # all checks must PASS
   node scripts/release-check.mjs vX.Y.Z --notes > /tmp/release-notes.md
   ```

3. Tag and push (human step — automation never tags or pushes):

   ```bash
   git tag -a vX.Y.Z -m "Symblix vX.Y.Z — <one-line summary>" \
     -m "- bullet summary of notable changes (see CHANGELOG [X.Y.Z])"
   git push origin vX.Y.Z
   ```

4. Verify the tagged tree, then publish the GitHub Release with the
   changelog section verbatim as notes:

   ```bash
   node scripts/release-check.mjs --verify-tag vX.Y.Z
   gh release create vX.Y.Z --title "Symblix vX.Y.Z" --notes-file /tmp/release-notes.md
   ```

5. Re-run `node scripts/preflight-themes-site.mjs` and redeploy the demo
   (`symblix.lexbytes.org`) from the tagged tree with
   `--baseURL https://symblix.lexbytes.org/`.
6. Record the release in the launch record: tag time, listing expiry date
   (tag time + 540 days), and next-review date.

### Launch record

| Date (UTC) | Event |
| --- | --- |
| 2026-12-15 | `v0.1.0` tagged and released (first public snapshot). |
| 2026-12-16 | `v0.1.1` tagged and released (publication documentation set + author alignment to Prestin Liu, OQ-1). Listing expiry for v0.1.1: **2028-06-07** (tag + 540d). Next release due by **2028-05-01** — re-tag at least annually, well before expiry (the builder drops themes 18 months after their last version). |
| 2026-12-16 | Upstream submission: [gohugoio/hugoThemesSiteBuilder#875](https://github.com/gohugoio/hugoThemesSiteBuilder/pull/875) (`Add theme hugo-symblix-theme`, one `themes.txt` line). Local builder preflight green (25 assertions incl. author/tags/images). Netlify preview had **not** triggered as of writing (fork-PR previews need a maintainer trigger) — see the PR comment with preflight evidence. |
| — | Live listing: <https://themes.gohugo.io/themes/hugo-symblix-theme/> — verify after upstream merge + the next 00:00 UTC rebuild: title *Symblix*, tags {dark mode, docs, multilingual}, min Hugo 0.166.0, real screenshot (not placeholder), Demo button → <https://symblix.lexbytes.org/>. Then record the live-verification date here. |

Cadence: ship at least one patch release per year (docs-only counts) so the
listing never approaches its 18-month expiry; the release-check/preflight
gates in this repo are the whole checklist.

#### Demo redeploy (manual)

The demo does not auto-deploy on push. To redeploy from a tag:

```bash
git worktree add --detach /tmp/demo-src vX.Y.Z
ln -s "$PWD/node_modules" /tmp/demo-src/node_modules   # or npm ci in the worktree
cd /tmp/demo-src && npm run diagrams
hugo --source exampleSite --theme hugo-theme-symblix \
  --baseURL https://symblix.lexbytes.org/ \
  --destination /tmp/symblix-demo --cleanDestinationDir --panicOnWarning
# upload /tmp/symblix-demo via the maintainer's channel, then:
curl -fsSI https://symblix.lexbytes.org/
```

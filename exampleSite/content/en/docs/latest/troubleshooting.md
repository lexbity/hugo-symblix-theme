+++
title = "Troubleshooting"
description = "Symptom → cause → fix for the common Symblix install and build traps — each reproduced before writing."
related = ["/en/docs/latest/installation/", "/en/docs/latest/configuration/", "/en/docs/latest/deployment/"]
weight = 85
+++

Every entry below was reproduced in a scratch consumer site before being written down here. If your symptom is not listed, build with `--panicOnWarning` first — most configuration drift surfaces as a warning there.

## Pages publish under `/en/en/docs/…` (doubled language prefix)

- **Cause:** `[languages.en]` has no `contentDir`. Hugo then treats `content/` as the content root, so `content/en/docs/…` publishes at `/en/en/docs/…` (verified: the build succeeds silently at the doubled path).
- **Fix:** add `contentDir = "content/en"` to each `[languages.<code>]` block. This is required even for single-language sites.

## `module "hugo-theme-symblix" not found in …/themes/…`

- **Cause:** the two install methods are mixed. With `theme = "hugo-theme-symblix"` set, Hugo looks under `themes/`; with a `[module]` import it resolves via Go modules. Setting both (or the wrong one for your setup) fails module loading, e.g. `module "github.com/lexbity/hugo-symblix-theme" not found in "…/themes/github.com/lexbity/hugo-symblix-theme"`.
- **Fix:** pick exactly one method from [Installation](/en/docs/latest/installation/): module import (no `theme=`) or `themes/hugo-theme-symblix` directory (no `[module]` import).

## Tailwind source build fails mentioning `security.exec`

- **Cause:** `HUGO_PARAMS_DOCS_TAILWINDSOURCE=true` (the `npm run dev` mode) makes the theme invoke the Tailwind CLI through Hugo's exec policy, which by default allows only `sass`/`go`/`git` — the build fails in the base template (verified).
- **Fix:** either build with the pre-built CSS (unset the env var; the default path needs no Node at all), or allow the CLI in your site config:

  ```toml
  [security.exec]
  allow = ['^(dart-)?sass$', '^go$', '^git$', '^node$', '^postcss$', '^tailwindcss$']
  ```

## Search page shows only the static catalog; `search-index.json` is 404

- **Cause:** the `SearchIndex` output format is not enabled, so no per-language index is published (verified: removing it from `[outputs]` removes `/en/search-index.json` while the no-JS fallback catalog still renders).
- **Fix:** ensure `[outputs] home = ["HTML", "RSS", "SearchIndex"]` in `hugo.toml` (both canonical configs on the [Installation](/en/docs/latest/installation/) page include it).

## Preset switcher is missing/invisible without JavaScript

- **Cause:** expected behavior, not a bug. The switcher renders only when `params.features.themeSwitcher` is true, and is then hidden without JavaScript by a `<noscript><style>[data-preset-switcher]{display:none !important}</style></noscript>` rule in `head.html` (verified in built output). No-JS readers get the configured default preset plus the CSS `prefers-color-scheme` fallback.
- **Fix:** none needed. If you *do* want the switcher visible, enable `features.themeSwitcher` and browse with JavaScript on.

## Mermaid blocks render as plain code blocks

- **Cause:** diagrams are pre-rendered to SVG at build time; a block with no pre-rendered diagram falls back to a plain code block so drafting never breaks a build (verified in a scratch site: fallback markup, no SVG `<img>`).
- **Fix:** run the pipeline before `hugo` — `npm run diagrams` in the theme repo, or in your site: `node <theme>/scripts/render-diagrams.mjs --content content --out assets/diagrams` (`MMDC_BIN` overrides the renderer binary). To turn the silent fallback into a CI-visible failure, set `params.docs.mermaid.enforce = true`: unrendered blocks then warn (`mermaid block <hash> has no pre-rendered diagram…`) and fail `--panicOnWarning` builds (verified).

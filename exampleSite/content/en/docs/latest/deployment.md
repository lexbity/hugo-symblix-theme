+++
title = "Deployment"
description = "Publish a Symblix site: baseURL rules, GitHub Pages, Netlify, Cloudflare, and CSP."
related = ["/en/docs/latest/installation/", "/en/docs/latest/configuration/", "/en/docs/latest/troubleshooting/"]
weight = 80
+++

Symblix publishes plain static files — any static host works. The details that bite are `baseURL` handling, the Go requirement of the module install method, and per-language 404 pages.

## baseURL and subpaths

Set `baseURL` to the site's canonical origin **including any subpath** (`https://example.org/docs/` for a project site). The theme emits root-relative asset URLs via Hugo's `relURL`-family helpers, so subpath deployments work without rewrites — but only when `baseURL` carries the subpath at build time. For staging previews of the same commit, override at build time instead of editing config:

```bash
hugo --baseURL https://staging.example.org/ --panicOnWarning
```

## GitHub Pages

Two Symblix specifics:

1. **Go is required for the module method.** The official Pages Hugo action does not install Go by default, and Hugo Modules shell out to it. Add a Go setup step before the Hugo build (Method B `themes/` installs avoid this entirely):

   ```yaml
   - uses: actions/setup-go@v5
     with:
       go-version: "1.26.x"   # any Go >= the toolchain Hugo Modules expect
   - uses: peaceiris/actions-hugo@v3
     with:
       hugo-version: "0.172.2"
       extended: true
   ```

2. **404 handling.** With `defaultContentLanguageInSubdir = true` Hugo renders a themed 404 per language (`/en/404.html`, …), but project sites serve a single root `404.html`. Point the host at the default language's file (in the Pages action, copy `public/en/404.html` to `public/404.html` before deploy, or accept the host default). Custom-domain/organization sites serving from the root do not have this constraint.

## Netlify

Netlify's build image includes Go, so the module method works out of the box. Pin Hugo explicitly so local and deployed builds match — the theme's floor is 0.166.0 and its CI brackets floor↔latest:

```toml
[build.environment]
  HUGO_VERSION = "0.172.2"
```

```bash
hugo --gc --minify --panicOnWarning
```

## Cloudflare Pages

Same shape as any static host: set the build command to the `hugo` line above and `HUGO_VERSION` if the dashboard offers it. The demo site for this theme is served through Cloudflare in front of its origin with that pattern; nothing theme-specific is required.

## Content Security Policy

The theme emits exactly two inline bootstrap scripts (both wrapped in try/catch, parse-time only):

1. Theme preference restore in `head.html` (existing).
2. Sidebar pre-paint opener in `scripts.html` (D-09).

Other enhancements use deferred external scripts. Scene pages additionally emit a small deferred motion bootstrap, which injects the fingerprinted heavy module with SRI only after admission. No inline JavaScript is added for scenes.

For a strict CSP, hash-allowlist the two bootstrap snippets (`script-src 'sha256-…'` per snippet). **Hashes change whenever those snippets are edited** — re-derive them after any theme upgrade that touches `head.html`/`scripts.html`, or relax to `'unsafe-inline'` for bootstrap scripts only. Everything else the theme emits is same-origin files, so no `font-src`/`style-src`/`img-src` allowances are needed unless your own `custom-head.html` additions introduce them.

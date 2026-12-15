# Changelog

All notable changes to the Symblix Hugo theme are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-12-16

Patch release carrying the completed publication documentation set, cut as
the submission snapshot for themes.gohugo.io.

### Added

- Installation page (Hugo Module + `themes/` methods, verbatim tested
  configs) and an external-site quickstart rewriting Getting Started.
- Generated reference documentation guarded by CI coverage gates:
  site parameters, front matter, data-file schemas, CSS custom tokens,
  and a complete shortcode reference for all 46 shortcodes.
- Customization expansion (generated CSS import/token/partial regions,
  chrome and footer documentation), multilingual how-to, deployment
  guide with consolidated CSP, troubleshooting page (every entry
  reproduced before writing), and credits page.

### Changed

- Author attribution aligned across `theme.toml` and `LICENSE`
  (Prestin Liu).
- CI hardened: runner pinned to ubuntu-26.04 with Playwright ^1.66.0,
  Node 22, software-WebGL Firefox under xvfb.

## [0.1.0] - 2026-12-15

First tagged public release, prepared for submission to
[themes.gohugo.io](https://themes.gohugo.io/). Earlier history exists only as
untagged commits on `main`; 0.1.0 is the first tree consumers can pin to, and
the first snapshot the themes site builder resolves. As a 0.x release, the
configuration surface may still break in minor releases; breaking changes
will be marked **BREAKING** in this file.

### Added

- Versioned, multilingual documentation trees tracking software releases,
  with a version switcher, translation-status warnings, and per-language
  content roots. Archived versions can be `noindex`ed and excluded from the
  sitemap and search index.
- No-JavaScript baseline: navigation, TOC, switchers, tabs, and the search
  fallback all work with JavaScript disabled; JS only enhances.
- Static-first search: per-language `search-index.json` with in-browser
  instant search and a server-rendered catalog without JS.
- Server-side Chroma syntax highlighting and build-time Mermaid rendering
  to static SVG (light/dark variants, content-hash cached) — zero external
  runtime requests by default.
- Seven color presets with self-hosted Inter/JetBrains Mono fonts, adaptive
  callouts, and preset-driven syntax palettes; pre-built CSS ships with the
  theme (Tailwind source build optional).
- Project front page: `release`, `install`, and `downloads` shortcodes,
  `topbar`/`rail` chrome layouts, an expanded menu-driven footer, CSS-only
  hero glow/motion variants, bento `feature-grid` tiles, and a click-to-load
  `video` shortcode (native playback for self-hosted files).
- Scene scaffolding: poster-first `scene` mounts on a vendored,
  sha256-pinned three.js runtime with lazy, policy-gated loading and
  per-scene error isolation; the theme ships the stage, sites ship scenes.
- Listing-ready metadata for themes.gohugo.io (`theme.toml`, declared
  `[module.hugoVersion]`, listing screenshot/thumbnail) and the
  machine-checked consumer contract: minimal consumer fixtures for both
  Hugo Module and `themes/` installs run in CI
  (`scripts/verify-consumers.mjs`).

[Unreleased]: https://github.com/lexbity/hugo-symblix-theme/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/lexbity/hugo-symblix-theme/releases/tag/v0.1.1
[0.1.0]: https://github.com/lexbity/hugo-symblix-theme/releases/tag/v0.1.0

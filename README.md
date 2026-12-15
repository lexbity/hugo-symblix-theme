# Symblix

A Hugo documentation theme for versioned, multilingual docs with a no-JavaScript baseline, server-side syntax highlighting, and static-first search.

![Symblix documentation theme](https://raw.githubusercontent.com/lexbity/hugo-symblix-theme/main/images/screenshot.png)

**[Live demo](https://symblix.lexbytes.org/) · [Documentation](https://symblix.lexbytes.org/en/docs/latest/) · [Components](https://symblix.lexbytes.org/en/docs/latest/components/)**

## Install (Hugo Module)

Requires Hugo (extended) ≥ 0.166.0, Go, and git. In your site's repository, use this `hugo.toml` (adjust `baseURL`, `title`, and the module path passed to `hugo mod init`):

```toml
baseURL = "https://example.org/"
title = "My Docs"
defaultContentLanguage = "en"
defaultContentLanguageInSubdir = true

[languages.en]
label = "English"
locale = "en-US"
direction = "ltr"
weight = 1
contentDir = "content/en"

[taxonomies]
tag = "tags"

[params.docs]
root = "docs"
rightToc = true

[outputs]
home = ["HTML", "RSS", "SearchIndex"]

[module]
  [[module.imports]]
    path = "github.com/lexbity/hugo-symblix-theme"
```

```bash
hugo mod init example.org/my-docs   # your own module path; creates go.mod
hugo mod tidy                       # downloads the theme (pin with: hugo mod get github.com/lexbity/hugo-symblix-theme@v0.1.0)
hugo server                         # after adding the content tree below
```

Minimum content tree (one leaf page plus a search page):

```txt
content/en/_index.md                       (home)
content/en/docs/latest/_index.md           (docs root)
content/en/docs/latest/getting-started.md  (a page; weight orders the sidebar)
content/en/docs/latest/search.md           (layout = "search")
```

Without Go (for example GitHub Pages' default Hugo setup), clone the theme into `themes/hugo-theme-symblix` instead and set `theme = "hugo-theme-symblix"` at the top of `hugo.toml` in place of the `[module]` block. See the [documentation](https://symblix.lexbytes.org/en/docs/latest/configuration/) for the full configuration model.

## Requirements

- Hugo (extended) — the template floor is 0.166 (the optional Tailwind source build's 0.161+ requirement is subsumed by the floor).
- A top-level docs section (`content/<lang>/docs/…` by default, configurable via `params.docs.root`). Versioning features additionally read `data/docs_versions.yaml`; see the [Versioning](https://symblix.lexbytes.org/en/docs/latest/versioning/) docs page for the full model.
- With `defaultContentLanguageInSubdir = true`, Hugo renders the themed 404 per language (`/en/404.html`, …). Hosts that serve a single root 404 (GitHub Pages) should point their 404 setting at the default language's `404.html`.

## Highlights

- **No-JavaScript baseline:** reading, navigation, the table of contents, the version/language switchers, tabs, and the search fallback all work with JavaScript disabled. JavaScript only adds enhancements (instant search, code copy buttons, saved theme preference, sidebar filtering).
- **Search:** each language publishes a `search-index.json`; the search page runs instant in-browser search over it (version/type/topic filters) and falls back to a server-rendered page catalog plus the browse index without JavaScript.
- **Syntax highlighting:** server-side Chroma highlighting with a theme-aware token palette — no client-side highlighter.
- **Mermaid diagrams:** fenced `mermaid` blocks render to static SVG at build time (light + dark variants, cached by content hash); unrendered blocks fall back to a plain code block. In your own site repository run `node <theme>/scripts/render-diagrams.mjs --content content --out assets/diagrams` before `hugo` (`MMDC_BIN` overrides the `mermaid-cli` binary). See [Diagrams](https://symblix.lexbytes.org/en/docs/latest/components/diagrams/).
- **Presets:** seven swappable color presets (light/dark) with self-hosted Inter and JetBrains Mono variable fonts (`font-display: swap`, zero external requests), adaptive callouts, and automatic syntax-palette switching. See [Presets](https://symblix.lexbytes.org/en/docs/latest/components/presets/).
- **Versioning & multilingual:** current + archived docs trees with a version switcher and page-equivalent resolution (`noindex`/sitemap/search exclusion for archived releases); per-language trees with translation-status warnings and graceful untranslated-page fallback.
- **Pre-built CSS:** ships compiled CSS so sites need only Hugo. Tailwind CSS v4 is an optional development dependency for styling from source.
- **Project front page:** `release`, `install`, and `downloads` shortcodes compose a software landing page that is complete without JavaScript; `feature-grid` renders bento tiles, and the `video` shortcode plays self-hosted media natively or loads YouTube through a click-to-load facade. See [Project front page](https://symblix.lexbytes.org/en/docs/latest/components/project/) and [Video](https://symblix.lexbytes.org/en/docs/latest/components/video/).
- **Motion & scenes:** CSS-only hero glow variants, glyph stroke-draw, and scroll reveals (all collapsing under `prefers-reduced-motion` and in print — see [Motion](https://symblix.lexbytes.org/en/docs/latest/components/motion/)), plus poster-first 3D `scene` mounts on a vendored, version-pinned three.js runtime — the theme ships the stage, sites ship the scenes, and a broken scene returns to its poster (see [Scenes](https://symblix.lexbytes.org/en/docs/latest/components/scenes/)).

### Front-page chrome and footer

Two developer-selected chrome layouts (`params.docs.frontPage.chrome`, not user-switchable): `"topbar"` (default header bar) or `"rail"` (Material-style icon rail, collapsing to a no-JS `<details>` dropdown on narrow screens). Rail glyphs come from each header-menu entry's `params.icon`; shipped social icons are `github`, `x`, `bluesky`, `youtube`, `rss` (any other name renders a globe glyph). The footer grows menu columns from `params.docs.footer.columns` (per-language menus; omit to keep the slim footer):

```toml
[params.docs.frontPage]
chrome = "rail"   # "topbar" (default) or "rail"

[[languages.en.menus.header]]
name = "Docs"
pageRef = "/docs/latest/"
weight = 10
  [languages.en.menus.header.params]
  icon = "book-open"

[[params.docs.social]]
name = "GitHub"
url = "https://github.com/lexbity/hugo-symblix-theme"
icon = "github"   # optional; falls back to the lowercased name

[params.docs.footer]
description = "Versioned, multilingual documentation without JavaScript."

[[params.docs.footer.columns]]
title = "Product"
menu = "footer"
```

## Documentation

The example site is the theme documentation, with live demos of every component:

- [Getting Started](https://symblix.lexbytes.org/en/docs/latest/getting-started/)
- [Configuration](https://symblix.lexbytes.org/en/docs/latest/configuration/)
- [Navigation](https://symblix.lexbytes.org/en/docs/latest/navigation/)
- [Versioning](https://symblix.lexbytes.org/en/docs/latest/versioning/)
- [Multilingual](https://symblix.lexbytes.org/en/docs/latest/multilingual/)
- [Search](https://symblix.lexbytes.org/en/docs/latest/search/)
- [Customization](https://symblix.lexbytes.org/en/docs/latest/customization/)
- [Components](https://symblix.lexbytes.org/en/docs/latest/components/) · [Diagrams](https://symblix.lexbytes.org/en/docs/latest/components/diagrams/) · [Video](https://symblix.lexbytes.org/en/docs/latest/components/video/) · [Presets](https://symblix.lexbytes.org/en/docs/latest/components/presets/) · [Motion](https://symblix.lexbytes.org/en/docs/latest/components/motion/) · [Scenes](https://symblix.lexbytes.org/en/docs/latest/components/scenes/)

Start with [Configuration](https://symblix.lexbytes.org/en/docs/latest/configuration/) for the parameter model.

## Authoring

The theme includes archetypes for common documentation page types:

```bash
hugo new --source exampleSite --theme hugo-theme-symblix content/en/docs/latest/my-page.md
hugo new --source exampleSite --theme hugo-theme-symblix --kind how-to content/en/docs/latest/user-guide/my-task.md
hugo new --source exampleSite --theme hugo-theme-symblix --kind tutorial content/en/docs/latest/tutorials/my-tutorial.md
hugo new --source exampleSite --theme hugo-theme-symblix --kind home content/en/_index.md
```

Available archetypes: `default`, `home`, `tutorial`, `how-to`, `reference`, `explanation`, `migration`, `release-note`. They do not force any folder structure — use them wherever they fit. The `home` archetype scaffolds a project front page with the release, install, and downloads shortcodes.

## Development

The example site doubles as the theme documentation and links to itself through the symlink `exampleSite/themes/hugo-theme-symblix → ../..`. On Windows, enable symlink support before cloning (`git config --global core.symlinks true`, or run Git with developer mode); if the symlink was checked out as a plain file, recreate it manually. See [CONTRIBUTING.md](CONTRIBUTING.md) for prerequisites and the release process.

```bash
npm install        # only needed for Tailwind source builds, diagrams, and tests
npm run dev        # example site, CSS compiled from Tailwind source (watches)
npm run dev:prebuilt
npm run diagrams   # pre-render ```mermaid blocks to assets/diagrams (cached)
npm run build      # production build using the committed pre-built CSS
npm run check      # build with --panicOnWarning (CI mode)
npm test           # Playwright suite (needs `npm run test:install` once)
npm run build:css  # regenerate assets/css/compiled/theme.css after CSS edits
npm run lint:motion      # development-only motion lint (ESLint 10)
npm run test:motion:unit # scheduler/resource ownership tests
```

A plain `hugo` build works without npm: the theme loads `assets/css/compiled/theme.css` by default. Building from the Tailwind source layers instead requires the Tailwind CLI allowed in Hugo's security policy (see the example site's `hugo.toml`).

## Non-Goals

The theme intentionally omits the following. They are not bugs; they are design boundaries.

1. **No client-side dependency additions.** No search library, no font loader, no framework. The core bundle budget stays under ~20 KB minified JS. The one recorded exception (SYM-MOT-001): a vendored, version-pinned three.js runtime behind the scene scaffolding — its own budget (≤ 780 KB raw / ≤ 220 KB gzip), admitted by a ≤ 4 KiB same-origin bootstrap after load and idle only for visible or activated scenes, never render-blocking, poster-first without JavaScript. Reduced motion prevents heavy runtime and scene requests; revocation retires scenes for the document lifetime. Any future optional subsystem follows the same shape: own budget, lazy-only, complete static fallback.
2. **No fuzzy/typo-tolerant search.** The hand-rolled exact-token matcher stays. Revisit only with evidence.
3. **No "edit on GitHub", analytics bundling, or feedback widgets.** The `custom-head.html` hook is the sanctioned extension point; the theme ships none of them.
4. **Self-hosted fonts only.** The theme bundles Inter and JetBrains Mono fonts locally. Font configuration accepts stack declarations with bundled fonts as the first choice, followed by system fallbacks.
5. **No PDF / whole-version export.** Recorded as a possible future feature, not a commitment.
6. **No JS-required navigation of any kind.** ⌘K-style palettes are excluded by the no-JS contract.
7. **No whole-system refactor of parked areas.** Sidebar collapse/scroll-spy, per-version index splitting, and `render-image` improvements are out of blast radius and recorded as follow-ons.

## Revisit Triggers

- Search index > 2 MB raw per language → per-version index splitting.
- Nav tree "uncomfortably tall" in real use → collapse/filter work.
- PDF/whole-version export → possible future feature, no commitment.

## Privacy

The theme makes **zero external runtime requests**. No fonts, scripts, analytics, or tracking are loaded from third parties. All assets (CSS, JS, favicon, search index) are served from the same origin. The optional `custom-head.html` hook is the single sanctioned extension point for site owners who wish to add third-party resources.

The one opt-in exception is the `video` shortcode's YouTube facade: page load stays third-party-free, and the nocookie player is fetched only after the visitor clicks play (self-hosted `src` videos never touch a third party).

## Content Security Policy

The theme emits exactly two inline bootstrap scripts (both wrapped in try/catch, parse-time only):

1. Theme preference restore in `head.html` (existing).
2. Sidebar pre-paint opener in `scripts.html` (D-09).

Other enhancements use deferred external scripts. Scene pages additionally emit
a small deferred motion bootstrap, which injects the fingerprinted heavy module
with SRI only after admission. No inline JavaScript is added for scenes. Strict-CSP sites must hash-allowlist the two snippets (hashes change when edited — documented as a maintenance note) or relax to `'unsafe-inline'` for bootstrap only.

## License

MIT — see [LICENSE](LICENSE). Bundled fonts are under the SIL Open Font License 1.1 ([Inter](static/fonts/inter/LICENSE.txt) · [JetBrains Mono](static/fonts/jetbrains-mono/LICENSE.txt)); the vendored three.js runtime is MIT-licensed ([license](assets/js/vendor/three/LICENSE)).

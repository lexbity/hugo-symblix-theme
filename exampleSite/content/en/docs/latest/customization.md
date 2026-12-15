+++
title = "Customization"
description = "Customize Symblix by layering CSS, overriding tokens and partials, and shaping chrome."
related = ["/en/docs/latest/components/", "/en/docs/latest/configuration/", "/en/docs/latest/components/presets/"]
weight = 70
+++

Customization is done with Hugo templates, CSS layers, and content authoring — always by *adding and overriding in your site*, never by editing the theme copy you consume.

## CSS: pre-built by default, Tailwind optional

The theme ships pre-built CSS at `assets/css/compiled/theme.css`. A downstream site needs only Hugo — no Node.js, no npm, no security-policy changes — and pages load a single fingerprinted stylesheet.

The stylesheet is generated from a Tailwind CSS v4 entrypoint plus plain component layers, so you can customize with or without a Node toolchain:

- **Without Node:** add your own plain-CSS layers in the downstream site (loaded after the theme stylesheet) and override the theme's custom properties (see [Design tokens](#design-tokens) below) from your own CSS. This is the supported path for most sites.
- **With Node (Tailwind source build):** work in a clone of the theme repository, edit `assets/css/input.css` and the component layers it imports, then regenerate the compiled file with `npm run build:css`. For live development `npm run dev` compiles from source on each build (`HUGO_PARAMS_DOCS_TAILWINDSOURCE=true`) and requires the Tailwind CLI to be allowed in Hugo's security policy — see [Configuration](/en/docs/latest/configuration/).

The source entrypoint (`assets/css/input.css`) pins Tailwind's candidate detection to the theme's own class sources — the `@source` directives below are load-bearing (auto-detection would also scan prose in docs content and silently change compiled output; vendored bundles and motion internals are excluded for the same reason):

<!-- docgen:cssImports:start -->
```css
@import "tailwindcss" source(none);
@source "../layouts";
@source "../js";
@source not "../js/vendor";
@source not "../js/motion";
@import "./theme.css";
@import "./presets.css";
@import "./syntax-light.css";
@import "./syntax-dark.css";
@import "./components/shortcodes.css";
@import "./components/badges.css";
@import "./components/shell.css";
@import "./components/nav.css";
@import "./components/sidebar.css";
@import "./components/toc.css";
@import "./components/browse.css";
@import "./components/content.css";
@import "./components/code.css";
@import "./components/tables.css";
@import "./components/callouts.css";
@import "./components/details.css";
@import "./components/figures.css";
@import "./components/video.css";
@import "./components/steps.css";
@import "./components/cards.css";
@import "./components/landing.css";
@import "./components/site-header.css";
@import "./components/site-rail.css";
@import "./components/project.css";
@import "./components/reference.css";
@import "./components/navigation-components.css";
@import "./components/choice-groups.css";
@import "./components/print-components.css";
@import "./components/print.css";
@import "./components/site-footer.css";
@import "./components/preset-switcher.css";
@import "./components/motion.css";
```
<!-- docgen:cssImports:end -->

## Design tokens

Colors, callout/badge palettes, code highlighting, density, radius, and layout widths are driven by `--docs-*` custom properties. Preset definitions (`data/docs_presets.yaml`) set the color tokens per preset; `theme.css` sets the structural defaults. Override any token in your own later stylesheet to re-skin a single site without forking presets:

<!-- docgen:cssTokens:start -->
| Custom property | Defined in | Description |
| --- | --- | --- |
| `--docs-accent` | presets.css, theme.css | Accent color: links, highlights, focus (preset). |
| `--docs-badge-danger` | presets.css, theme.css | — |
| `--docs-badge-info` | presets.css, theme.css | — |
| `--docs-badge-success` | presets.css, theme.css | — |
| `--docs-badge-warning` | presets.css, theme.css | — |
| `--docs-bg` | presets.css, theme.css | Page background (preset). |
| `--docs-border` | presets.css, theme.css | Border color (preset). |
| `--docs-callout-danger` | presets.css, theme.css | — |
| `--docs-callout-deprecated` | presets.css, theme.css | — |
| `--docs-callout-experimental` | presets.css, theme.css | — |
| `--docs-callout-info` | presets.css, theme.css | — |
| `--docs-callout-note` | presets.css, theme.css | — |
| `--docs-callout-success` | presets.css, theme.css | — |
| `--docs-callout-tip` | presets.css, theme.css | — |
| `--docs-callout-warning` | presets.css, theme.css | — |
| `--docs-choice-ok` | presets.css, theme.css | — |
| `--docs-choice-warn` | presets.css, theme.css | — |
| `--docs-code-bg` | presets.css, theme.css | Code block background (preset). |
| `--docs-code-comment` | presets.css, theme.css | — |
| `--docs-code-constant` | presets.css, theme.css | — |
| `--docs-code-error` | presets.css, theme.css | — |
| `--docs-code-function` | presets.css, theme.css | — |
| `--docs-code-keyword` | presets.css, theme.css | — |
| `--docs-code-number` | presets.css, theme.css | — |
| `--docs-code-operator` | presets.css, theme.css | — |
| `--docs-code-string` | presets.css, theme.css | — |
| `--docs-code-text` | presets.css, theme.css | — |
| `--docs-code-type` | presets.css, theme.css | — |
| `--docs-component-radius` | theme.css | Corner radius scale for components (visual preset). |
| `--docs-content-width` | theme.css | Maximum reading-column width. |
| `--docs-density-component-gap` | theme.css | — |
| `--docs-density-component-padding` | theme.css | — |
| `--docs-focus-offset` | presets.css, theme.css | — |
| `--docs-focus-ring` | presets.css, theme.css | Focus outline color. |
| `--docs-font-body` | theme.css | Body font stack (bundled Inter first). |
| `--docs-font-mono` | theme.css | Monospace font stack (bundled JetBrains Mono first). |
| `--docs-muted` | presets.css, theme.css | Secondary/muted text color (preset). |
| `--docs-shadow` | presets.css, theme.css | Card/popover shadow. |
| `--docs-sidebar-width` | theme.css | Docs sidebar width. |
| `--docs-surface` | presets.css, theme.css | Card/panel background (preset). |
| `--docs-surface-2` | presets.css, theme.css | Raised/secondary surface (preset). |
| `--docs-text` | presets.css, theme.css | Primary text color (preset). |
| `--docs-toc-width` | theme.css | Right table-of-contents column width. |
| `--docs-warn` | presets.css, theme.css | — |
<!-- docgen:cssTokens:end -->

To define a whole new color system instead of overriding individual tokens, add a preset (data file or inline `docs.theme.presets`) — see [Presets](/en/docs/latest/components/presets/).

## Content customization

The theme's shortcodes cover the major documentation patterns — see the [Shortcode Reference](/en/docs/latest/components/shortcode-reference/) for the complete parameter contract of all 46 shortcodes, and the individual component pages for live demos.

## Overriding partials

Any theme partial can be overridden by placing a file at the same path under your site's `layouts/partials/`. The sanctioned, stable extension points are:

<!-- docgen:partials:start -->
| Partial | Override at | Description |
| --- | --- | --- |
| `partials/docs/custom-head.html` | `layouts/partials/docs/custom-head.html` | Sanctioned extension hook for site <head> additions (analytics, extra CSS/JS). The only supported place for third-party resources. |
| `partials/docs/helpers/icon-svg.html` | `layouts/partials/docs/helpers/icon-svg.html` | Generic glyph set for rail/header icons; override to add glyphs (unknown names fall back to a styled initial). |
| `partials/docs/helpers/social-icon.html` | `layouts/partials/docs/helpers/social-icon.html` | Social brand icons (`github`, `x`, `bluesky`, `youtube`, `rss`); override to add brands. |
| `partials/docs/logo.html` | `layouts/partials/docs/logo.html` | Brand/logo rendering (logo image or site-title wordmark). |
<!-- docgen:partials:end -->

The `custom-head.html` hook is the one supported place for third-party resources (analytics, tag managers, extra fonts). Everything else it would normally do belongs in your own templates/CSS, because the theme's contract is **zero external runtime requests** by default (see [Deployment](/en/docs/latest/deployment/#content-security-policy) for the CSP implications of adding any).

Example override — add a verification meta tag from config:

```go
{{/* layouts/partials/docs/custom-head.html in YOUR site */}}
<meta name="verify-example" content="token123">
```

## Site chrome: favicon, footer, and project links

The chrome around the docs is parameterized in the site config:

```toml
[params.docs]
# Defaults to the theme's preset-accented favicon.svg; drop your own
# favicon.svg into your site's static/ folder (or point this at any file).
favicon = "favicon.svg"

[[params.docs.social]]
name = "GitHub"
url = "https://github.com/you/project"

[[params.docs.social]]
name = "Mastodon"
url = "https://mastodon.social/@you"

[params.docs.footer]
copyright = "Your project authors"          # defaults to the site title
licenseURL = "https://opensource.org/licenses/MIT"
licenseLabel = "MIT"                        # defaults to the localized "License"
poweredBy = true                            # "Powered by Hugo" line
description = "Versioned, multilingual documentation without JavaScript."
```

Social links render with `rel="me"`, so they double as identity verification links (Mastodon and friends). The footer appears on every page, docs and landing alike.

### Front-page chrome layouts

The landing page supports two developer-selected layouts via `params.docs.frontPage.chrome` (not user-switchable): `"topbar"` (default header bar) and `"rail"` (Material-style vertical icon rail from 48rem up, keeping the header — with its no-JS `<details>` dropdown — as the mobile chrome in both layouts).

Rail entries take their glyph from each header-menu entry's `params.icon`; shipped social icons are `github`, `x`, `bluesky`, `youtube`, `rss` (any other name renders a globe glyph; add brands by overriding `docs/helpers/social-icon.html`, and generic glyphs via `docs/helpers/icon-svg.html`):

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
url = "https://github.com/you/project"
icon = "github"   # optional; falls back to the lowercased name
```

### Expanded footer columns

Omit `description` and `columns` to keep the original slim footer. With either set, the footer gains a link tier: a brand column (wordmark, description, social icons) plus one column per `params.docs.footer.columns` entry. Each column renders a Hugo menu, so menus are defined **per language** (titles in the columns block are also per-language; see the example site's `hugo.toml` for the full pattern):

```toml
[[params.docs.footer.columns]]
title = "Product"
menu = "footer"

[[languages.fr.params.docs.footer.columns]]
title = "Produit"
menu = "footer"
```

## Accessibility and performance

The theme keeps the public output static, semantic, and printable. That means any downstream customization should preserve headings, landmarks, and text-first navigation rather than replacing them with script-driven widgets.

{{< note title="Recommended rule" >}}
If a customization makes the page harder to read without JavaScript or in print, it conflicts with the theme's final supported contract.
{{< /note >}}

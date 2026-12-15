+++
title = "Configuration"
nav = { title = "Configure" }
description = "Configure the theme, the content tree, and the example site from scratch."
since = "v1.2"
experimental = true
tags = ["configuration"]
related = ["/en/docs/latest/installation/", "/en/docs/latest/getting-started/", "/en/docs/latest/navigation/", "/en/docs/latest/front-matter/", "/en/docs/latest/data-files/"]
date = 2026-05-01
weight = 20
+++

Configuration is where the theme becomes your site rather than the example site.

## Minimal Hugo config

The canonical minimal configs live on the [Installation](/en/docs/latest/installation/) page — one verbatim block per install method (Hugo Module recommended, `themes/` directory as the Go-less alternative) — and are kept in sync with the tested consumer fixtures by `scripts/check-doc-snippets.mjs` in CI. Two parts of that config deserve emphasis because omitting either breaks URLs or search silently:

- The `[languages]` block matters even for a single language: without `contentDir = "content/en"`, Hugo treats `content/` as the content root and pages under `content/en/` publish to doubled paths like `/en/en/docs/…`, which breaks manual-navigation lookups.
- `[outputs] home` must include `SearchIndex` so the theme publishes the per-language `search-index.json` used by the search page.

Navigation needs no `[params.docs.nav]` block for the minimal shape: the sidebar is generated from the content tree by default (`mode = "auto"`); set `mode = "manual"` only when you want a curated `data/docs_nav.yaml` (see [Navigation](/en/docs/latest/navigation/) and [Data Files](/en/docs/latest/data-files/)).

## Content tree

The example site expects a straightforward tree of Markdown pages:

```txt
content/
  en/
    docs/
      latest/
        _index.md
        getting-started.md
        configuration.md
        navigation.md
```

The example site adds more pages, but the core idea stays the same: use folders and `_index.md` for navigation groups, use front matter `weight` for ordering, and let Hugo build the tree.

## Parameters

Every site parameter the theme reads, with its effective default. This table is **generated** from `scripts/docgen/registry.json` — edit the registry, not the table (`node scripts/docgen/generate.mjs`); CI fails on drift (`generate.mjs --check`, `check-doc-coverage.mjs`). Note the two easily-confused preset knobs: `docs.theme.preset` is the *color* preset ID (default `symblix-light`), while `docs.theme.visualPreset` is the shape variant (`minimal`, `rounded`, `high-contrast`).

<!-- docgen:siteParams:start -->
| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `params.docs.components.reference.headingLevel` | int | 3 | — | Heading level used by reference-family shortcodes (`param`, `property`, …). |
| `params.docs.components.reference.showLifecycleBadges` | bool | true | — | Render since/deprecated/removed/experimental badges in reference entries. |
| `params.docs.favicon` | string (path) | theme favicon.svg (accent-templated) | — | Favicon URL/path overriding the shipped preset-accented `favicon.svg`. |
| `params.docs.footer` | map | {} | — | Footer configuration; see the `docs.footer.*` entries. The expanded link tier renders only when `description` or `columns` is set. |
| `params.docs.footer.columns` | list of {title, menu} | [] | — | One footer column per entry, each rendering the named Hugo menu (defined per language). |
| `params.docs.footer.copyright` | string | site title | — | Copyright holder line in the footer meta tier. |
| `params.docs.footer.description` | string (markdown) | none | — | Brand-column description text in the expanded footer. |
| `params.docs.footer.licenseLabel` | string | "License" (localized) | — | Link text for `docs.footer.licenseURL`. |
| `params.docs.footer.licenseURL` | string (URL) | none (line omitted) | — | License link shown next to the copyright line when set. |
| `params.docs.footer.poweredBy` | bool | false | — | Render the "Powered by Hugo" line in the footer meta tier. |
| `params.docs.frontPage.chrome` | string ∈ {topbar, rail} | "topbar" | — | Front-page chrome layout chosen by the site developer (not user-switchable): header bar or icon rail. |
| `params.docs.logo` | string (path) | none (site-title wordmark) | — | Logo image shown in header/footer brand instead of the text wordmark. |
| `params.docs.logoAlt` | string | site title | — | Alt text / wordmark text when `docs.logo` is unset (falls back to the site title). |
| `params.docs.mermaid.enforce` | bool | false | — | Warn at build time when a mermaid block has no pre-rendered diagram (fails `--panicOnWarning` builds). |
| `params.docs.motion.viewTransitions` | bool | false | — | Opt in to cross-document view transitions where the browser supports them (inert elsewhere; no-JS behavior unchanged). |
| `params.docs.nav.data` | string | "docs_nav" | — | Data file name (without extension) for manual navigation; per-version files append `_<versionId>`. |
| `params.docs.nav.mode` | string ∈ {auto, manual} | "auto" | — | Sidebar navigation source: content tree (`auto`) or a curated data file (`manual`). |
| `params.docs.rightToc` | bool | true | — | Show the right-hand "On this page" table of contents. Per-page front matter `rightToc`/`toc` overrides it. |
| `params.docs.root` | string | "docs" | — | Name of the top-level docs section under each language's content directory. |
| `params.docs.social` | list of {name, url, icon?} | [] | — | Social/profile links rendered with `rel="me"` in header/footer. `icon` selects a shipped glyph, falling back to the lowercased name. |
| `params.docs.tailwindSource` | bool | false | — | Build CSS from the Tailwind source layers instead of the committed pre-built stylesheet. Development-only; requires the Tailwind CLI in `[security.exec]`. |
| `params.docs.theme` | map | {} | — | Visual identity configuration; see the `docs.theme.*` entries. |
| `params.docs.theme.availablePresets` | list of string (preset IDs) | all defined presets | — | Subset of presets offered in the switcher. The default preset must be in this list (validated). |
| `params.docs.theme.colors` | map {accent?, light?, dark?} | {} | — | Legacy direct color overrides (hex-validated). Prefer preset definitions for new sites. |
| `params.docs.theme.density` | string ∈ {comfortable, compact, dense} | "comfortable" | — | Spacing density for callouts and code blocks. |
| `params.docs.theme.fonts` | map {body?, mono?} | {} | — | Font-stack overrides applied after the stylesheet; bundled Inter/JetBrains Mono remain first choice unless replaced. |
| `params.docs.theme.preset` | string (preset ID) | "symblix-light" | — | Default color preset ID from `data/docs_presets.yaml` (theme-shipped or site-defined). Unknown IDs warn and fall back to `symblix-light`. |
| `params.docs.theme.presets` | list of preset maps | [] | — | Inline preset definitions in config, merged with `data/docs_presets.yaml` presets (same schema). |
| `params.docs.theme.visualPreset` | string ∈ {minimal, rounded, high-contrast} | "minimal" | — | Shape variant for the chrome (corners/contrast), independent of the color preset. |
| `params.docs.validation.showAuthorWarnings` | bool | false | — | Emit author-facing build warnings (e.g. figure without alt text). |
| `params.docs.versions.keepLive` | int | 1 | — | How many newest versions are not force-marked archived by derivation (data-file `archived` still wins per version). |
| `params.docs.versions.noindexArchived` | bool | false | — | Add `noindex` to archived versions and exclude them from sitemap and search index. |
| `params.docs.versions.warnUnresolved` | bool | false | — | Warn when the version switcher cannot find a page equivalent and falls back to the version root. Useful as a lint pass; noisy by design. |
| `params.features.themeSwitcher` | bool | false | — | Render the preset/light-dark switcher controls. Without it, visitors get the configured default preset (and the OS color-scheme CSS fallback). |
| `params.images` | list of string (URLs/paths) | [] | — | Site-default social images (`og:image`/`twitter:image`); a page's own `images` front matter overrides per page. |
| `params.seo.openGraph` | bool | false | — | Emit Open Graph meta tags (`og:title/description/image/url`). |
| `params.seo.twitterCards` | bool | false | — | Emit Twitter card meta tags; card type upgrades to `summary_large_image` when images are set. |
<!-- docgen:siteParams:end -->

## CSS customization

The theme ships pre-built CSS at `assets/css/compiled/theme.css`, so a site works with `hugo` alone — no Node.js, npm, or security-policy changes required. The compiled stylesheet is regenerated from the Tailwind source layers with `npm run build:css` whenever you customize them.

If you build styles from source (see [Customization](/en/docs/latest/customization/)), allow the Tailwind CLI in Hugo's security policy:

```toml
[security.exec]
allow = ['^(dart-)?sass$', '^go$', '^git$', '^node$', '^postcss$', '^tailwindcss$']
```

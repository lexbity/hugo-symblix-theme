+++
title = "Getting Started"
description = "Install Symblix in your own Hugo site and build your first docs page."
related = ["/en/docs/latest/installation/", "/en/docs/latest/configuration/", "/en/docs/latest/navigation/"]
weight = 10
+++

This guide assumes **your own site repository** — not the Symblix repository. In about five minutes you will have a Symblix docs site building locally, with navigation, search, and the no-JavaScript fallback all working.

## 1. Install the theme

Follow [Installation](/en/docs/latest/installation/): Method A (Hugo Module) is recommended and pins the theme in your `go.mod`; Method B (`themes/` directory) needs no Go toolchain. That page gives both complete `hugo.toml` blocks — this guide deliberately does not repeat them, so there is exactly one config to copy from.

## 2. Add the minimum content tree

Create the smallest tree that renders a complete site (the [Installation page](/en/docs/latest/installation/) shows the exact file contents):

```txt
content/en/_index.md                       home page
content/en/docs/latest/_index.md           docs root (section page)
content/en/docs/latest/getting-started.md  your first leaf page
content/en/docs/latest/search.md           search page (layout = "search")
```

Section pages (`_index.md`) create navigation groups; regular Markdown pages become leaf nodes, ordered by front-matter `weight`. The sidebar is generated from this tree automatically — no navigation data file is needed unless you want a curated order (see [Navigation](/en/docs/latest/navigation/)).

## 3. Build and open your first page

```bash
hugo server
```

Open <http://localhost:1313/en/docs/latest/getting-started/> — you should see your page with the docs sidebar, a right-hand table of contents, and the version/language switchers. For a production build (warnings fail the build, which catches config drift early):

```bash
hugo --panicOnWarning
```

## First-build checklist

- [ ] The getting-started page renders with sidebar navigation.
- [ ] Open the search page (`/en/docs/latest/search/`), type a word from your page, and confirm a result appears.
- [ ] Disable JavaScript in your browser (or open the page with JS blocked), reload, and confirm navigation, the table of contents, and the search fallback catalog still work — this is the theme's no-JS baseline, not a degraded mode.
- [ ] Print-preview the page: print output drops navigation chrome and keeps the content clean.

When all four pass, your site is wired correctly. Next steps: [Configuration](/en/docs/latest/configuration/) for parameters, [Navigation](/en/docs/latest/navigation/) for sidebar control, and [Versioning](/en/docs/latest/versioning/) when your docs need to track software releases.

## MkDocs-to-Hugo mapping

If you are coming from MkDocs, map the concepts like this:

| MkDocs | Hugo equivalent |
| --- | --- |
| `docs/index.md` | Section `_index.md` |
| Nested pages | Folders with `_index.md` and child pages |
| Nav file | Content tree or optional `data/docs_nav.yaml` |
| Markdown extensions | Hugo Markdown plus render hooks and shortcodes |

{{< note title="No-JS baseline" >}}
Navigation, browsing, print output, and component examples are all static HTML. JavaScript only enhances (instant search, copy buttons, saved preferences) — every enhancement has a complete no-JS path.
{{< /note >}}

{{< details title="Working on Symblix itself" >}}
The commands on this page are for *consumer* sites. If you are working in the Symblix theme repository, the example site — which is also this documentation — runs from the repository root:

```bash
hugo server --source exampleSite --theme hugo-theme-symblix
npm run dev        # example site with Tailwind source CSS (watches)
npm run build      # production build of the example site
npm test           # Playwright suite
```

See `CONTRIBUTING.md` in the repository for prerequisites and the release process.
{{< /details >}}

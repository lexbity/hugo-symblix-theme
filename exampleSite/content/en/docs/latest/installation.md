+++
title = "Installation"
description = "Install Symblix in your own Hugo site: Hugo Module (recommended) or themes/ directory."
related = ["/en/docs/latest/getting-started/", "/en/docs/latest/configuration/"]
weight = 5
+++

Symblix can be installed into any Hugo site in two ways. **Method A (Hugo Module)** is recommended: the theme version is pinned in your `go.mod` and updated with one command. **Method B (`themes/` directory)** needs no Go toolchain and suits environments where Go is unavailable. Both methods use the same content tree and configuration shape afterwards — only the install block differs.

## Which name where

| Name | Where it appears |
| --- | --- |
| `github.com/lexbity/hugo-symblix-theme` | Hugo Module import path in `hugo.toml`, and the [themes.gohugo.io](https://themes.gohugo.io/themes/hugo-symblix-theme/) listing slug |
| Symblix | Display name (`theme.toml` `name`, documentation, listing title) — pronounced SIM-blix |
| `hugo-theme-symblix` | Directory name for Method B installs (`theme = "hugo-theme-symblix"`) |
| `symblix` | npm package name, used only inside the theme repository |

Mixing the methods is the most common install error: with a `[module]` import, do **not** also set `theme = "hugo-theme-symblix"` (Hugo looks for that name under `themes/`), and with Method B do not add a `[module]` import for the theme.

## Prerequisites

| Requirement | Method A (Module) | Method B (`themes/`) |
| --- | --- | --- |
| Hugo extended ≥ 0.166.0 | required | required |
| Go | required (Hugo Modules) | not required |
| git | required (module downloads) | required (clone) or any copy method |
| Network at build time | first `hugo mod tidy` per version; CI runners need Go + git | only for the initial clone |
| Node.js / npm | not required | not required |

Symblix ships pre-built CSS, so a consuming site needs only Hugo (plus Go/git for Method A). Node is exclusively for developing the theme itself or opting into the Tailwind source build.

## Method A — Hugo Module (recommended)

Create your site (or use an existing one), then write this `hugo.toml` — adjust `baseURL` and `title` for your project:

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

The sections that matter: `[languages.en] contentDir` keeps URLs single-prefixed (`/en/docs/…`, never `/en/en/docs/…`), and `[outputs]` adds the `SearchIndex` output format so Hugo publishes a per-language `search-index.json` for the search page. Without it the search page falls back to the static catalog.

Initialize the module, pin the theme version, and resolve dependencies:

```bash
hugo mod init example.org/my-docs        # your own module path; writes go.mod
hugo mod get github.com/lexbity/hugo-symblix-theme@v0.1.0
hugo mod tidy                            # writes go.mod/go.sum — commit both
```

Commit `go.mod` and `go.sum`: they pin the exact theme version your site was built against, and CI reproduces that build.

### Updating

```bash
hugo mod get -u github.com/lexbity/hugo-symblix-theme   # latest release
# or pin a specific version:
hugo mod get github.com/lexbity/hugo-symblix-theme@v0.2.0
hugo mod tidy
```

Read the [changelog](https://github.com/lexbity/hugo-symblix-theme/blob/main/CHANGELOG.md) before updating: as a 0.x theme, minor releases may break configuration, and breaking changes are marked there. In CI, Hugo Modules require Go and git on the runner (for example `actions/setup-go` on GitHub Actions); if Go is unavailable, use Method B.

## Method B — themes/ directory

Clone (or copy) the theme into your site's `themes/` directory under the name `hugo-theme-symblix`, then write this `hugo.toml` (note `theme = …` at the top, and no `[module]` import):

```toml
baseURL = "https://example.org/"
title = "My Docs"
theme = "hugo-theme-symblix"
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
```

```bash
git clone https://github.com/lexbity/hugo-symblix-theme.git themes/hugo-theme-symblix
hugo server
```

Update by pulling inside the theme directory (`git -C themes/hugo-theme-symblix pull`). A symlink to a local checkout works the same way (`ln -s /path/to/theme themes/hugo-theme-symblix`); on Windows enable symlink support first (`git config --global core.symlinks true`, or Developer Mode), and recreate the link manually if it checked out as a plain file. A git submodule (`git submodule add … themes/hugo-theme-symblix`) also works, with updates via `git submodule update --remote`.

## Content tree (both methods)

Whichever method you chose, Symblix expects a per-language docs tree. The minimum that renders a working site:

```txt
content/en/_index.md                       home page
content/en/docs/latest/_index.md           docs root (section page)
content/en/docs/latest/getting-started.md  a leaf page (weight orders it)
content/en/docs/latest/search.md           search page (layout = "search")
```

`content/en/_index.md`:

```md
+++
title = "Home"
description = "My documentation home page."
+++

Welcome to the documentation.
```

`content/en/docs/latest/_index.md`:

```md
+++
title = "Docs"
description = "Documentation home."
weight = 1
+++

Documentation home.
```

`content/en/docs/latest/getting-started.md`:

```md
+++
title = "Getting Started"
description = "First page of the documentation."
weight = 10
+++

Write your first page here.
```

`content/en/docs/latest/search.md`:

```md
+++
title = "Search"
description = "Search the documentation."
layout = "search"
weight = 60
+++
```

Build and serve:

```bash
hugo server        # http://localhost:1313/en/docs/latest/getting-started/
hugo --panicOnWarning   # production build (warnings fail the build)
```

Then continue with [Getting Started](/en/docs/latest/getting-started/), which walks the first-build checklist, and [Configuration](/en/docs/latest/configuration/) for the full parameter model.

## If the build fails

- **`module "hugo-theme-symblix" not found in …/themes/`** — you set `theme = …` without a `themes/hugo-theme-symblix` directory, or mixed methods. Pick Method A *or* B (see the name table above).
- **Search page shows only the static catalog** — the `SearchIndex` output is missing; add `home = ["HTML", "RSS", "SearchIndex"]` under `[outputs]` (both config blocks above include it).
- **Pages publish under `/en/en/docs/…`** — `[languages.en] contentDir` is missing, so Hugo treats `content/` as the root instead of `content/en/`.

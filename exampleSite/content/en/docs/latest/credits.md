+++
title = "Credits"
description = "Licenses and attribution for Symblix and its bundled third-party assets."
related = ["/en/docs/latest/installation/"]
weight = 90
+++

## Symblix

The Symblix theme itself is MIT-licensed — see [LICENSE](https://github.com/lexbity/hugo-symblix-theme/blob/main/LICENSE) in the repository.

## Bundled fonts

Symblix self-hosts Inter and JetBrains Mono (variable WOFF2) under the SIL Open Font License 1.1; each font tree in the theme carries its license text:

- Inter — `static/fonts/inter/LICENSE.txt` (also SIL OFL 1.1)
- JetBrains Mono — `static/fonts/jetbrains-mono/LICENSE.txt` (SIL OFL 1.1)

## Vendored three.js

Scene scaffolding vendors three.js **0.180.0** (`three@0.180.0`, MIT), pinned by SHA-256 in `scripts/vendor-three.manifest.json` and upgraded only via `scripts/vendor-three.mjs`. License text ships at `assets/js/vendor/three/LICENSE` in the theme tree.

## Built with Hugo

Site generation, Markdown rendering (Goldmark), and syntax highlighting (Chroma) come from [Hugo](https://gohugo.io/), produced by the Hugo project and its contributors. This documentation site — like every Symblix site — runs entirely on that static output.

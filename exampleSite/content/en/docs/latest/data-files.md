+++
title = "Data Files"
description = "Schemas for docs_versions, docs_nav, docs_presets, and scene asset manifests."
related = ["/en/docs/latest/configuration/", "/en/docs/latest/versioning/", "/en/docs/latest/navigation/"]
weight = 35
+++

Four YAML data files shape a Symblix site. The schemas below are **generated** from `scripts/docgen/registry.json` — edit the registry, not the tables.

<!-- docgen:dataFiles:start -->
### `data/docs_versions.yaml`
Version declarations overriding the derived version model (sections scanned from the content tree). Every field is optional: with no file, versions are derived entirely from folder names (`latest`/`current` or semver dirs) and `current` is `latest` when present, else the highest semver section.
| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `current` | string | — | Override for the live version slug. Honored only when it matches the derived current; on divergence the theme warns and derivation wins. |
| `versions[].id` | string | yes | Version slug; must match the folder name under the docs root in every language that has the tree. |
| `versions[].label` | string | — | Display label in the version switcher (defaults to the id). |
| `versions[].weight` | int | — | Switcher ordering (higher first); derived from the semver id when absent. |
| `versions[].archived` | bool | — | Marks the version archived (also forced beyond `docs.versions.keepLive` by derivation). |

### `data/docs_nav.yaml`
Manual sidebar navigation (only read when `docs.nav.mode = "manual"`). Per-version trees use `data/docs_nav_<versionId>.yaml` (e.g. `docs_nav_v1.0.yaml`); other versions keep the base file.
| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `items[].title` | string | yes | Navigation label. |
| `items[].page` | string (content path) | — | Internal page path (language-prefixed, e.g. `/en/docs/latest/`). |
| `items[].url` | string (URL) | — | External target for off-site entries. |
| `items[].external` | bool | — | Marks the entry external (icon/new-context rendering). |
| `items[].children` | list (recursive items) | — | Nested navigation entries, same shape as `items[]`. |

### `data/docs_presets.yaml`
Color preset definitions. The theme ships seven presets in this file; a site file with the same path merges/overrides by preset id, and inline `docs.theme.presets` config entries join the same registry.
| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `presets[].id` | string | yes | Unique lowercase-hyphenated preset identifier referenced by `docs.theme.preset`. |
| `presets[].label` | string | yes | Human-readable preset name shown in the switcher. |
| `presets[].description` | string | — | Short switcher description. |
| `presets[].mode` | string ∈ {light, dark} | yes | Selects the syntax-highlighting palette family. |
| `presets[].colors` | map (7 keys, all required) | yes | Base tokens: `bg`, `surface`, `surface2`, `text`, `muted`, `border`, `accent` (hex). |
| `presets[].callouts` | map (8 keys) | — | Semantic callout colors (`note`, `tip`, `info`, `warning`, `danger`, `success`, `deprecated`, `experimental`); derived from accent when absent. |
| `presets[].badges` | map (4 keys) | — | Badge colors (`info`, `warning`, `success`, `danger`); derived when absent. |

### `data/scenes/<id>.yaml`
Asset manifest for a `scene` shortcode's `assets` parameter: a flat map of safe names to site-relative asset paths, fingerprinted at build time and exposed to the scene module as `ctx.assets`.
| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `<name>` | string (asset path) | — | Safe name matching `^[a-z][a-z0-9_-]*$` mapping to a site-relative asset path; unknown names fail the build. |
<!-- docgen:dataFiles:end -->

{{< note title="Versions are derived, then overridden" >}}
`docs_versions.yaml` does not create versions — the theme derives them from your content folders (`latest`/`current`, or semver-named directories) and the data file only overrides labels, weights, archived flags, and (when it agrees with derivation) the current slug. That is why this example site ships a minimal `data/docs_versions.yaml` containing only the archived `v1.0` entry: the live `latest` tree needs no declaration. A `current:` value that disagrees with derivation warns at build time and derivation wins.
{{< /note >}}

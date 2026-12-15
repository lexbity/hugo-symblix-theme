+++
title = "Front Matter"
description = "Every front-matter key the theme reads, with types and defaults."
related = ["/en/docs/latest/configuration/", "/en/docs/latest/getting-started/"]
weight = 25
+++

Front matter is where a page declares how it behaves in navigation, search, cards, and lifecycle badges. This page is the complete list of keys the theme reads; Hugo's own keys (`title`, `weight`, `date`, `layout`, …) are included where the theme depends on them. The table is **generated** from `scripts/docgen/registry.json` — edit the registry, not the table.

<!-- docgen:frontMatter:start -->
| Key | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `date` | datetime | none (Hugo) | — | Publication date (Hugo-standard key listed for completeness). |
| `deprecated` | string | none | — | Deprecation marker/version; any truthy value renders the warning lifecycle badge with this value. |
| `description` | string | "" | — | Summary line used in cards, search results, and meta description/Open Graph. |
| `docType` | string | "" | — | Documentation type label (`tutorial`, `how-to`, `reference`, …) shown on cards and in search. |
| `experimental` | bool | false | — | Render the neutral "Experimental" lifecycle badge. |
| `images` | list of string | site `images` param | — | Per-page social images overriding the site-level `images` param. |
| `layout` | string | none (Hugo) | — | Template layout override (Hugo-standard; e.g. `layout = "search"` for the search page). |
| `nav.hidden` | bool | false | — | Exclude the page from sidebar navigation, browse pages, and the search index (the page still builds). A bare top-level `hidden = true` is NOT read — it must live inside the `nav` map. |
| `nav.title` | string | title | — | Sidebar/navigation label when it should differ from (or be shorter than) the page title. |
| `related` | list of string (page paths) | [] | — | Pages rendered in the related-pages block (language-prefixed content paths). |
| `removed` | string | none | — | Removal marker/version; any truthy value renders the danger lifecycle badge with this value. |
| `rightToc` | bool | docs.rightToc | — | Per-page table-of-contents override (checked before `toc`). |
| `since` | string | none | — | Version/episode the page applies since; rendered as a lifecycle badge. |
| `tags` | list of string | [] | — | Page tags (requires the `tags` taxonomy to be declared in site config). |
| `title` | string | filename-derived (Hugo) | — | Page title; also the left/top navigation label unless `nav.title` is set. |
| `toc` | bool | docs.rightToc | — | Per-page table-of-contents override; `rightToc` front matter is also honored and takes precedence. |
| `topics` | list of string | [] | — | Topic taxonomy terms, used as a search filter dimension. |
| `translationStatus` | string | none | — | Translation state shown in the translation warning (for example `machine` or `incomplete`). |
| `weight` | int | 0 (Hugo) | — | Ordering within the parent section/sidebar (ascending). |
<!-- docgen:frontMatter:end -->

{{< note title="The nav map matters" >}}
Hiding a page or renaming its navigation label must happen inside the `nav` map (`nav = { hidden = true }`, `nav = { title = "Short" }`). A bare top-level `hidden = true` is a different key that the theme does not read.
{{< /note >}}

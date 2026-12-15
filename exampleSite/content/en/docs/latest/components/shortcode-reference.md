+++
title = "Shortcode Reference"
description = "Complete parameter reference for all 46 Symblix shortcodes — generated tables, runnable examples."
related = ["/en/docs/latest/components/", "/en/docs/latest/components/scenes/", "/en/docs/latest/components/video/"]
weight = 90
+++

Complete parameter contract for every shortcode the theme ships. The master table and each parameter table are **generated** from `scripts/docgen/registry.json` (edit the registry, not the tables; `scripts/check-doc-coverage.mjs` fails CI on drift between templates and registry). Examples are copy-paste runnable in a consumer site — point asset paths at your own files. Live visual demos of most shortcodes live on the individual component pages; this page is the reference.

<!-- docgen:shortcodeMaster:start -->
| Shortcode | Family | Inner content | Required |
| --- | --- | --- | --- |
| [`badge`](#badge) | reference | none | — |
| [`callout`](#callout) | alerts | required | inner content |
| [`card`](#card) | structure | optional | — |
| [`cards`](#cards) | structure | required | inner content |
| [`child-pages`](#child-pages) | structure | optional | — |
| [`cli-command`](#cli-command) | reference | optional | — |
| [`code`](#code) | code | required | inner content |
| [`code-group`](#code-group) | structure | required | inner content |
| [`config-option`](#config-option) | reference | optional | — |
| [`cta`](#cta) | landing | optional | — |
| [`danger`](#danger) | alerts | required | inner content |
| [`deprecated`](#deprecated) | alerts | required | inner content |
| [`details`](#details) | structure | optional | — |
| [`download`](#download) | landing | none | `label`, `href` |
| [`downloads`](#downloads) | landing | required | inner content |
| [`env-var`](#env-var) | reference | optional | — |
| [`experimental`](#experimental) | alerts | required | inner content |
| [`feature`](#feature) | structure | optional | — |
| [`feature-grid`](#feature-grid) | structure | required | inner content |
| [`figure`](#figure) | media | none | — |
| [`hero`](#hero) | landing | optional | — |
| [`hero-img`](#hero-img) | landing | optional | `media` |
| [`http-endpoint`](#http-endpoint) | reference | optional | — |
| [`info`](#info) | alerts | required | inner content |
| [`install`](#install) | landing | required | inner content |
| [`install-method`](#install-method) | landing | required | `label`, inner content |
| [`method`](#method) | reference | optional | — |
| [`methods`](#methods) | reference | required | inner content |
| [`note`](#note) | alerts | required | inner content |
| [`param`](#param) | reference | optional | — |
| [`property`](#property) | reference | optional | — |
| [`related-grid`](#related-grid) | structure | optional | — |
| [`release`](#release) | landing | none | `version` |
| [`reveal-text`](#reveal-text) | media | required | inner content |
| [`scene`](#scene) | media | optional | `src`, `poster`, `title` |
| [`scene-track`](#scene-track) | media | required | inner content |
| [`section-map`](#section-map) | structure | optional | — |
| [`status-code`](#status-code) | reference | optional | — |
| [`step`](#step) | structure | optional | — |
| [`steps`](#steps) | structure | required | inner content |
| [`success`](#success) | alerts | required | inner content |
| [`tab`](#tab) | structure | optional | — |
| [`tabs`](#tabs) | structure | required | inner content |
| [`tip`](#tip) | alerts | required | inner content |
| [`video`](#video) | media | none | `title` |
| [`warning`](#warning) | alerts | required | inner content |
<!-- docgen:shortcodeMaster:end -->

### badge

Small pill/badge, optionally linked. Also accepts its label as positional parameter 0.

```go
{{</* badge label="Stable" status="success" */>}}
```

<!-- docgen:shortcode:badge:start -->
Inner content: **none** — this shortcode renders from its parameters only.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `external` | bool | false | — | Mark the link as external. |
| `href` | string | "" | — | Link target (http(s) URLs and root-relative paths are meaningful; unknown schemes are escaped). |
| `icon` | string | "" | — | Glyph name from `docs/helpers/icon-svg.html` (unknown names fall back to a styled initial). |
| `iconFallback` | string | "" | — | Fallback glyph/initial when `icon` is absent or unknown. |
| `label` | string | positional 0, else "" | — | Badge text; also accepted as positional parameter 0. |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:badge:end -->

### callout

Generic typed callout. Prefer the fixed wrappers (`note`, `tip`, …) unless you need a custom `type`/`icon`.

```go
{{</* callout type="warning" title="Heads up" */>}}
Something in the inner content needs attention.
{{</* /callout */>}}
```

<!-- docgen:shortcode:callout:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `compact` | bool | false | — | Compact callout rendering. |
| `icon` | string | "" | — | Glyph name from `docs/helpers/icon-svg.html` (unknown names fall back to a styled initial). |
| `iconFallback` | string | "" | — | Fallback glyph/initial when `icon` is absent or unknown. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `title` | string | localized type name | — | Callout heading; defaults to the localized type name. |
| `type` | string | "note" | — | Callout tone: note, tip, info, warning, danger, success, deprecated, experimental. |
<!-- docgen:shortcode:callout:end -->

### card

Single link card for grids and listings.

```go
{{</* card title="Getting Started" href="/docs/latest/getting-started/" */>}}
Start here for the five-minute tour.
{{</* /card */>}}
```

<!-- docgen:shortcode:card:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `badge` | string | "" | — | Badge text rendered beside the title. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `description` | string | "" | — | Card body text when no inner content is given. |
| `external` | bool | false | — | Mark the link as external. |
| `href` | string | "" | — | Link target (http(s) URLs and root-relative paths are meaningful; unknown schemes are escaped). |
| `icon` | string | "" | — | Glyph name from `docs/helpers/icon-svg.html` (unknown names fall back to a styled initial). |
| `title` | string | "Card" | — | Card heading. |
<!-- docgen:shortcode:card:end -->

### cards

Grid container that lays out `card` children.

```go
{{</* cards columns="3" */>}}
{{</* card title="One" href="/one/" */>}}First.{{</* /card */>}}
{{</* card title="Two" href="/two/" */>}}Second.{{</* /card */>}}
{{</* /cards */>}}
```

<!-- docgen:shortcode:cards:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `columns` | string | "auto" | — | `auto` or a column count for the grid. |
| `compact` | bool | false | — | Compact spacing variant. |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:cards:end -->

### child-pages

Lists child pages of a section root, optionally with descriptions and docType badges.

```go
{{</* child-pages root="/docs/latest/" title="In this section" */>}}
```

<!-- docgen:shortcode:child-pages:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `emptyMessage` | string | "" | — | Message rendered when no children/pages match. |
| `maxItems` | int | 0 | — | Maximum number of entries to render (0 = unlimited). |
| `root` | string | "" | — | Section path whose child pages are listed. |
| `showDescriptions` | bool | true | — | Show linked pages' descriptions. |
| `showDocType` | bool | true | — | Show linked pages' docType badges. |
| `style` | string | "cards" | — | Rendering style variant. |
| `title` | string | "" | — | Heading/title text. |
<!-- docgen:shortcode:child-pages:end -->

### cli-command

Reference entry for a command-line flag/option, with lifecycle badges (shared schema with `param` and siblings; the inner body is the description).

```go
{{</* cli-command name="--verbose" type="bool" default="false" */>}}
Increase logging verbosity.
{{</* /cli-command */>}}
```

<!-- docgen:shortcode:cli-command:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | "" | — | Entry name. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:cli-command:end -->

### code

Code panel inside `code-group` (or standalone): titled, optionally language-highlighted, with filename/language badges. Alias params `label` for `title` and `lang` for `language` are honored.

```go
{{</* code title="Install" language="bash" filename="terminal" */>}}
hugo server
{{</* /code */>}}
```

<!-- docgen:shortcode:code:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `filename` | string | "" | — | Filename badge in the panel header. |
| `label` | string | — | — | Alias for `title` when `title` is omitted. |
| `lang` | string | — | — | Alias for `language`. |
| `language` | string | `lang` alias | — | Highlighting language for the block; alias `lang` also accepted (plain-text lexers render unhighlighted). |
| `title` | string | `label`, else `"Code"` | — | Panel heading; falls back to `label`, then `"Code"`. |
<!-- docgen:shortcode:code:end -->

### code-group

Tabbed container for `code` panels.

```go
{{</* code-group */>}}
{{</* code title="npm" language="bash" */>}}npm install{{</* /code */>}}
{{</* code title="yarn" language="bash" */>}}yarn add{{</* /code */>}}
{{</* /code-group */>}}
```

<!-- docgen:shortcode:code-group:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:code-group:end -->

### config-option

Reference entry for a configuration option (shared schema with `param`; inner body is the description).

```go
{{</* config-option name="params.docs.root" type="string" default="docs" */>}}
Top-level docs section name.
{{</* /config-option */>}}
```

<!-- docgen:shortcode:config-option:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | "" | — | Entry name. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:config-option:end -->

### cta

Call-to-action section with a heading, body, and up to two buttons (buttons render only when their href is set).

```go
{{</* cta title="Start building" href="/docs/latest/getting-started/" label="Get started" */>}}
Deploy your documentation site today.
{{</* /cta */>}}
```

<!-- docgen:shortcode:cta:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `href` | string | "" | — | Link target (http(s) URLs and root-relative paths are meaningful; unknown schemes are escaped). |
| `label` | string | localized "Learn more" | — | Primary button text; defaults to the localized "Learn more". |
| `secondaryHref` | string | "" | — | See the component documentation. |
| `secondaryLabel` | string | localized "Learn more" | — | Secondary button text; defaults to the localized "Learn more". |
| `title` | string | "Call to action" | — | Section heading. |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:cta:end -->

### danger

Fixed danger-toned callout (no parameters; heading is the localized type name).

```go
{{</* danger */>}}
This action cannot be undone.
{{</* /danger */>}}
```

<!-- docgen:shortcode:danger:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:danger:end -->

### deprecated

Fixed deprecated-toned callout (no parameters).

```go
{{</* deprecated */>}}
This API was deprecated in v0.1.0; use the replacement instead.
{{</* /deprecated */>}}
```

<!-- docgen:shortcode:deprecated:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:deprecated:end -->

### details

Native `<details>` disclosure that also prints expanded. `title` falls back to the `summary` alias, then "Details".

```go
{{</* details title="How does this work?" open=true */>}}
Under the hood, everything is static HTML.
{{</* /details */>}}
```

<!-- docgen:shortcode:details:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `open` | bool | false | — | Render expanded by default. |
| `summary` | string | "Details" | — | Legacy alias used when `title` is omitted. |
| `title` | string | `summary`, else `"Details"` | — | Summary line; falls back to `summary`, then `"Details"`. |
<!-- docgen:shortcode:details:end -->

### download

Single binary-download row (label and href are required; the build fails without them). Rows render unconditionally; platform matching is a progressive enhancement only.

```go
{{</* download label="Linux x86_64" platform="linux" href="/releases/app-linux-amd64.tar.gz" size="4.2 MB" primary=true */>}}
```

<!-- docgen:shortcode:download:start -->
Inner content: **none** — this shortcode renders from its parameters only.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `checksum` | string | — | — | Checksum-file URL shown as a linked sha256. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `href` | string | "" | yes | Download URL. Required (build fails without it). |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
| `label` | string | "" | yes | Download link label. Required (build fails without it). |
| `platform` | string | "" | — | Platform key (`linux`, `macos`, `windows`) used for the suggested-download enhancement; other values render plainly. |
| `primary` | bool | false | — | Emphasize as the primary/recommended download. |
| `size` | string | — | — | Human-readable size shown as muted text. |
<!-- docgen:shortcode:download:end -->

### downloads

Container for `download` rows.

```go
{{</* downloads */>}}
{{</* download label="Linux x86_64" platform="linux" href="/releases/app-linux-amd64.tar.gz" */>}}
{{</* /downloads */>}}
```

<!-- docgen:shortcode:downloads:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
<!-- docgen:shortcode:downloads:end -->

### env-var

Reference entry for an environment variable (shared `param`-family schema).

```go
{{</* env-var name="HUGO_BASEURL" type="string" */>}}
Overrides the site base URL at build time.
{{</* /env-var */>}}
```

<!-- docgen:shortcode:env-var:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | "" | — | Environment variable name. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:env-var:end -->

### experimental

Fixed experimental-toned callout (no parameters).

```go
{{</* experimental */>}}
This feature is experimental and may change without notice.
{{</* /experimental */>}}
```

<!-- docgen:shortcode:experimental:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:experimental:end -->

### feature

Single feature tile (text, or media band with `feature-grid layout="media"`).

```go
{{</* feature title="Fast builds" icon="zap" href="/docs/" */>}}
Static output, near-instant builds.
{{</* /feature */>}}
```

<!-- docgen:shortcode:feature:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `eyebrow` | string | "" | — | Small eyebrow/kicker line above the title. |
| `href` | string | "" | — | Link target (http(s) URLs and root-relative paths are meaningful; unknown schemes are escaped). |
| `icon` | string | "" | — | Glyph name from `docs/helpers/icon-svg.html` (unknown names fall back to a styled initial). |
| `image` | string | "" | — | Media-band image path (media layout). |
| `imageAlt` | string | "" | — | Alt text for `image` (media layout). |
| `layout` | string | "text" | — | Tile layout variant (`text` or `media` band; see `feature-grid`). |
| `title` | string | "Feature" | — | Heading/title text. |
<!-- docgen:shortcode:feature:end -->

### feature-grid

Bento grid container: `layout="text"` equal tiles, `layout="media"` media-band tiles, `layout="lead"` asymmetric 1+2 band.

```go
{{</* feature-grid layout="lead" */>}}
{{</* feature title="Lead" image="/img/lead.svg" imageAlt="Lead visual" */>}}Big story.{{</* /feature */>}}
{{</* feature title="Side A" */>}}One.{{</* /feature */>}}
{{</* feature title="Side B" */>}}Two.{{</* /feature */>}}
{{</* /feature-grid */>}}
```

<!-- docgen:shortcode:feature-grid:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `columns` | string | "auto" | — | Column count/layout hint (`auto` or a number). |
| `layout` | string | "text" | — | `text` (equal tiles), `media` (media bands), or `lead` (asymmetric 1+2 band). |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:feature-grid:end -->

### figure

Standalone image figure with optional caption. Uses the image render hook's accessibility rules (`alt` required unless `decorative`).

```go
{{</* figure src="/images/architecture.svg" alt="System architecture diagram" caption="How the pieces fit." */>}}
```

<!-- docgen:shortcode:figure:start -->
Inner content: **none** — this shortcode renders from its parameters only.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `alt` | string | "" | — | Alt text. Required for accessibility unless `decorative` is set. |
| `caption` | string | "" | — | Caption rendered below the figure (markdown). |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `decoding` | string | "async" | — | Decoding hint (`async`/`sync`/`auto`). |
| `decorative` | bool | false | — | Marks the image decorative (empty alt, hidden from assistive tech). |
| `height` | string | "" | — | Height attribute / aspect handling hint. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `loading` | string | "lazy" | — | Loading behavior (`lazy`/`eager`). |
| `src` | string | — | — | Image source (site-relative or URL path). |
| `width` | string | "" | — | Width attribute / aspect handling hint. |
<!-- docgen:shortcode:figure:end -->

### hero

Front-page hero with optional eyebrow, glow variant, and up to two calls to action. Inner content renders as the lede when present.

```go
{{</* hero title="Build documentation that flies" subtitle="Versioned, multilingual, no-JS." variant="aurora" primaryHref="/docs/latest/" primaryLabel="Read the docs" */>}}
```

<!-- docgen:shortcode:hero:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `align` | string | "start" | — | Text alignment (`start`/`center`). |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `eyebrow` | string | "" | — | Eyebrow/kicker line above the heading. |
| `headingLevel` | string | "1" | — | Heading element level (`1`–`6`). |
| `primaryHref` | string | "" | — | Primary call-to-action link target. |
| `primaryLabel` | string | "" | — | Primary call-to-action label. |
| `secondaryHref` | string | "" | — | Secondary call-to-action link target. |
| `secondaryLabel` | string | "" | — | Secondary call-to-action label. |
| `subtitle` | string | "" | — | Subheading copy under the title (markdown). |
| `title` | string | page title | — | Hero heading; defaults to the page title. |
| `variant` | string | "default" | — | Glow/background variant (e.g. `pixel`, `aurora`, `scanline`, `pulse`, `beam`, `ripple`, `ripplebounce`, `synth`). |
<!-- docgen:shortcode:hero:end -->

### hero-img

Split hero: the `hero` text block beside a cropped, tilted screenshot card. `media` is required (warns otherwise — use `hero` for text-only).

```go
{{</* hero-img title="See it in action" media="/images/screenshot.png" mediaAlt="Documentation page screenshot" primaryHref="/docs/latest/" primaryLabel="Read the docs" */>}}
```

<!-- docgen:shortcode:hero-img:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `align` | string | "start" | — | See the component documentation. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `eyebrow` | string | "" | — | See the component documentation. |
| `headingLevel` | string | "1" | — | See the component documentation. |
| `media` | string | "" | yes | Screenshot/image source beside the text. Required (warns when omitted; use `hero` for text-only). |
| `mediaAlt` | string | "" | — | Alt text for `media`. |
| `primaryHref` | string | "" | — | See the component documentation. |
| `primaryLabel` | string | "" | — | See the component documentation. |
| `secondaryHref` | string | "" | — | See the component documentation. |
| `secondaryLabel` | string | "" | — | See the component documentation. |
| `subtitle` | string | "" | — | Secondary heading/label line. |
| `title` | string | page title | — | Heading/title text. |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:hero-img:end -->

### http-endpoint

Reference entry for an HTTP endpoint (method/path/auth plus the shared lifecycle schema).

```go
{{</* http-endpoint method="GET" path="/api/v1/items" auth="Bearer token" */>}}
List items.
{{</* /http-endpoint */>}}
```

<!-- docgen:shortcode:http-endpoint:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `auth` | string | "" | — | Authentication requirement text. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `method` | string | "" | — | HTTP method. |
| `path` | string | "" | — | Endpoint path. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:http-endpoint:end -->

### info

Fixed info-toned callout (no parameters).

```go
{{</* info */>}}
Background information that is not a warning.
{{</* /info */>}}
```

<!-- docgen:shortcode:info:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:info:end -->

### install

Copyable install-command block. The body is either a single command or one or more `install-method` children (two or more become a tabbed switcher); the build fails when neither is present.

```go
{{</* install label="From your terminal" */>}}
brew install my-tool
{{</* /install */>}}
```

<!-- docgen:shortcode:install:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
| `label` | string | — | — | Container heading above the command block(s). |
<!-- docgen:shortcode:install:end -->

### install-method

One labeled panel inside `install` (label required). Panels stack without JavaScript and tab with it.

```go
{{</* install */>}}
{{</* install-method label="Homebrew" */>}}brew install my-tool{{</* /install-method */>}}
{{</* install-method label="Script" */>}}curl -fsSL https://example.org/install.sh | sh{{</* /install-method */>}}
{{</* /install */>}}
```

<!-- docgen:shortcode:install-method:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
| `label` | string | "" | yes | Visible label text. |
<!-- docgen:shortcode:install-method:end -->

### method

Single method entry inside `methods` (title plus optional name badge/subtitle).

```go
{{</* method title="Fetch" name="fetch" subtitle="async" */>}}
Loads the resource.
{{</* /method */>}}
```

<!-- docgen:shortcode:method:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `badge` | string | "" | — | Badge text rendered beside the title. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | — | — | Method name shown as a badge when `title` differs. |
| `subtitle` | string | "" | — | Secondary heading/label line. |
| `title` | string | — | — | Method heading. |
<!-- docgen:shortcode:method:end -->

### methods

Container grouping `method` entries.

```go
{{</* methods */>}}
{{</* method title="Fetch" */>}}Loads the resource.{{</* /method */>}}
{{</* /methods */>}}
```

<!-- docgen:shortcode:methods:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:methods:end -->

### note

Fixed note-toned callout (no parameters).

```go
{{</* note */>}}
A neutral remark worth calling out.
{{</* /note */>}}
```

<!-- docgen:shortcode:note:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:note:end -->

### param

Reference entry for a function/CLI-style parameter (shared lifecycle schema; inner body is the description).

```go
{{</* param name="verbose" type="bool" default="false" */>}}
Enables verbose logging.
{{</* /param */>}}
```

<!-- docgen:shortcode:param:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | "" | — | Parameter name. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:param:end -->

### property

Reference entry for an object property (shared `param`-family schema).

```go
{{</* property name="items" type="list" */>}}
The collection entries.
{{</* /property */>}}
```

<!-- docgen:shortcode:property:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `name` | string | "" | — | Property name. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:property:end -->

### related-grid

Grid of cards for the current page's `related` front-matter pages.

```go
{{</* related-grid title="Keep reading" style="cards" */>}}
```

<!-- docgen:shortcode:related-grid:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `showDescription` | bool | true | — | Show linked pages' descriptions. |
| `showDocType` | bool | true | — | Show linked pages' docType badges. |
| `style` | string | "cards" | — | Rendering style variant. |
| `title` | string | "" | — | Heading/title text. |
<!-- docgen:shortcode:related-grid:end -->

### release

Version badge for a software release (version required). Escaped output — author input cannot inject markup.

```go
{{</* release version="v1.2.0" date="2026-11-01" href="/releases/v1.2.0/" */>}}
```

<!-- docgen:shortcode:release:start -->
Inner content: **none** — this shortcode renders from its parameters only.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `date` | string | "" | — | Human-readable release date. |
| `href` | string | "" | — | Changelog/release-notes link. |
| `label` | string | "" | — | Overrides the localized "Latest release" label. |
| `version` | string | "" | yes | Version string for the badge. Required (build fails without it). |
<!-- docgen:shortcode:release:end -->

### reveal-text

Word-by-word scroll reveal for a heading or lede (inner text required; reduced-motion and print show the final static text).

```go
{{</* reveal-text tag="h2" stagger="4%" */>}}
Documentation that reads beautifully
{{</* /reveal-text */>}}
```

<!-- docgen:shortcode:reveal-text:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | — | — | Extra CSS class(es) appended to the component's classes. |
| `stagger` | string (percentage) | "4%" | — | Per-word reveal step as a percentage (e.g. `4%`). |
| `tag` | string | "p" | — | Wrapping element: `p`, `h1`–`h4`, `span`, `div`. |
<!-- docgen:shortcode:reveal-text:end -->

### scene

Poster-first WebGL scene mount: a complete static figure (poster + overlay copy) that the lazy runtime upgrades in place. See [Scenes](/en/docs/latest/components/scenes/) for the authoring contract (signals, load strategies, budgets, failure isolation).

```go
{{</* scene src="js/scenes/orbit.js" poster="/images/scene-orbit-poster.svg" title="Orbit demo scene" height="24rem" pointer="on" */>}}
Overlay copy that stays readable over the art.
{{</* /scene */>}}
```

<!-- docgen:shortcode:scene:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `assets` | string | — | — | Manifest id in `data/scenes/<id>.yaml` whose entries become `ctx.assets`. |
| `class` | string | — | — | Extra CSS class(es) appended to the component's classes. |
| `height` | string (CSS length) | — | — | Preferred positive CSS length for the mount; mutually exclusive with `ratio`. |
| `load` | string | "visible" | — | Admission strategy: `visible` (starts in view) or `click` (starts on activation). |
| `pointer` | string | "off" | — | `on` arms pointer signals (fine-pointer devices only); default `off`. |
| `poster` | string | — | yes | Site-relative poster asset path shown before/without JS. Required; must exist in `assets/`. |
| `progress` | string | "mount" | — | `mount` (own intersection) or `track` (driven by a containing `scene-track`). |
| `ratio` | string (W/H) | — | — | Static aspect ratio like `16/9`; mutually exclusive with `height`. |
| `runtime` | string | "three" | — | Runtime adapter id; v1 ships `three` only. |
| `src` | string | — | yes | Site-relative path of the scene ES module in `assets/js/scenes/`. Required; URLs are rejected (zero-external-request contract). |
| `title` | string | — | yes | Accessible name (aria-label + poster alt). Required. |
<!-- docgen:shortcode:scene:end -->

### scene-track

Native-scroll wrapper reserving scroll distance for exactly **one** direct `scene` child with `progress="track"`, so the scene advances with document scroll instead of intersection alone. Live example (the demo scene from the [Scenes](/en/docs/latest/components/scenes/) page, tracked):

{{< scene-track length="160vh" >}}
{{< scene src="js/scenes/orbit.js" poster="/images/scene-orbit-poster.svg" title="Orbit scene inside a scroll track" progress="track" height="20rem" >}}
**Tracked orbit.** As you scroll through the reserved distance, the stage advances with the track.
{{< /scene >}}
{{< /scene-track >}}

<!-- docgen:shortcode:scene-track:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | — | — | Extra CSS class(es) appended to the component's classes. |
| `length` | string (CSS length) | "240vh" | — | Scroll distance reserved for the sticky scene (positive CSS length). |
<!-- docgen:shortcode:scene-track:end -->

### section-map

Tree map of a section (depth/breadth limited), optionally marking the current page and showing descriptions.

```go
{{</* section-map root="/docs/latest/" title="Documentation tree" depth="3" showDescriptions=true */>}}
```

<!-- docgen:shortcode:section-map:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `depth` | int | 2 | — | How many section levels to expand. |
| `maxItems` | int | 0 | — | Maximum number of entries to render (0 = unlimited). |
| `root` | string | "" | — | Content root path whose children are listed/rendered. |
| `showCurrent` | bool | true | — | Highlight the current page in the map. |
| `showDescriptions` | bool | false | — | Show linked pages' descriptions. |
| `style` | string | "tree" | — | Rendering style variant. |
| `title` | string | "" | — | Heading/title text. |
<!-- docgen:shortcode:section-map:end -->

### status-code

Reference entry for an HTTP status code or similar coded value (shared `param`-family schema, with `code`/`label`).

```go
{{</* status-code code="429" label="Too Many Requests" */>}}
Rate limit exceeded; back off and retry.
{{</* /status-code */>}}
```

<!-- docgen:shortcode:status-code:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `code` | string | "" | — | HTTP status code. |
| `default` | string | "" | — | Default value shown in the reference entry. |
| `deprecated` | string | "" | — | Deprecation marker/version (lifecycle badge). |
| `experimental` | string | "" | — | Render the experimental lifecycle badge when truthy. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `label` | string | "" | — | Status meaning label. |
| `removed` | string | "" | — | Removal marker/version (lifecycle badge). |
| `required` | string | "" | — | Required-marker shown in the reference entry (free-form as authored). |
| `since` | string | "" | — | Version/episode this applies since (lifecycle badge). |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `type` | string | "" | — | Value type declaration shown in the reference entry. |
<!-- docgen:shortcode:status-code:end -->

### step

Single numbered step inside `steps` (numbering is positional).

```go
{{</* step title="Install the theme" */>}}
Follow the Installation page.
{{</* /step */>}}
```

<!-- docgen:shortcode:step:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | — | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `optional` | bool | false | — | Mark the step optional. |
| `status` | string | "" | — | Status tone (badge color semantic) for the entry. |
| `title` | string | "" | — | Step heading. |
<!-- docgen:shortcode:step:end -->

### steps

Numbered procedure container for `step` children.

```go
{{</* steps title="Setup" */>}}
{{</* step title="Install" */>}}First do this.{{</* /step */>}}
{{</* step title="Build" optional=true */>}}Then this (optional).{{</* /step */>}}
{{</* /steps */>}}
```

<!-- docgen:shortcode:steps:start -->
Inner content: **required** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `compact` | bool | false | — | Compact spacing variant. |
| `id` | string | "" | — | Explicit element id; a stable id is derived when omitted. |
| `start` | int | 1 | — | First step number. |
| `title` | string | "" | — | Heading/title text. |
| `variant` | string | "default" | — | Visual variant modifier (theme-defined). |
<!-- docgen:shortcode:steps:end -->

### success

Fixed success-toned callout (no parameters).

```go
{{</* success */>}}
The migration completed successfully.
{{</* /success */>}}
```

<!-- docgen:shortcode:success:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:success:end -->

### tab

Single tab panel inside `tabs` (or `install` multi-method panels).

```go
{{</* tabs */>}}
{{</* tab title="npm" */>}}npm install{{</* /tab */>}}
{{</* tab title="yarn" */>}}yarn add{{</* /tab */>}}
{{</* /tabs */>}}
```

<!-- docgen:shortcode:tab:start -->
Inner content: **optional** — see the example above.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `badge` | string | "" | — | Badge text rendered beside the title. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `id` | string | — | — | Explicit element id; a stable id is derived when omitted. |
| `subtitle` | string | "" | — | Secondary heading/label line. |
| `title` | string | "Tab" | — | Tab label. |
<!-- docgen:shortcode:tab:end -->

### tabs

Tabbed container for `tab` panels (keyboard-accessible; stacks without JavaScript).

```go
{{</* tabs */>}}
{{</* tab title="One" */>}}First panel.{{</* /tab */>}}
{{</* tab title="Two" */>}}Second panel.{{</* /tab */>}}
{{</* /tabs */>}}
```

<!-- docgen:shortcode:tabs:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:tabs:end -->

### tip

Fixed tip-toned callout (no parameters).

```go
{{</* tip */>}}
Pro tip: this works without JavaScript too.
{{</* /tip */>}}
```

<!-- docgen:shortcode:tip:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:tip:end -->

### video

Embedded video: native `<video>` for self-hosted `src`, or a click-to-load nocookie YouTube facade for `youtube` (exactly one of the two). `title` is required for the accessible name.

```go
{{</* video src="/videos/demo.webm" poster="/videos/demo.jpg" title="Product tour" caption="Optional *markdown* caption." duration="2:41" */>}}
{{</* video youtube="VIDEO_ID" title="Launch talk" duration="10:34" */>}}
```

<!-- docgen:shortcode:video:start -->
Inner content: **none** — this shortcode renders from its parameters only.

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `caption` | string | "" | — | Markdown caption under the player. |
| `class` | string | "" | — | Extra CSS class(es) appended to the component's classes. |
| `duration` | string | "" | — | Runtime label shown on the facade (e.g. `10:34`). |
| `poster` | string | "" | — | Poster image (self-hosted thumbnail or facade background). |
| `src` | string | "" | — | Self-hosted media URL/path. Exactly one of `src`/`youtube` (warns otherwise; `src` wins if both given). |
| `title` | string | "" | yes | Accessible name. Required (warns and falls back to "Video" when omitted). |
| `type` | string | "" | — | MIME type override for self-hosted `src`. |
| `youtube` | string | "" | — | YouTube video ID for the click-to-load nocookie facade. Exactly one of `src`/`youtube`. |
<!-- docgen:shortcode:video:end -->

### warning

Fixed warning-toned callout (no parameters).

```go
{{</* warning */>}}
Proceed with care: this changes existing behavior.
{{</* /warning */>}}
```

<!-- docgen:shortcode:warning:start -->
Inner content: **required** — see the example above.

_No parameters._
<!-- docgen:shortcode:warning:end -->

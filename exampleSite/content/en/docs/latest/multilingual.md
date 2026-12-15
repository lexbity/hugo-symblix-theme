+++
title = "Multilingual"
description = "Translate the docs tree and keep language-specific fallbacks clear."
related = ["/en/docs/latest/versioning/", "/en/docs/latest/getting-started/", "/en/docs/latest/configuration/"]
weight = 50
+++

The theme is built around Hugo's multilingual mode.

## Language configuration

The example site defines each language in `exampleSite/hugo.toml`:

| Language | Locale | Direction |
| --- | --- | --- |
| English | `en-US` | `ltr` |
| French | `fr-FR` | `ltr` |
| Japanese | `ja-JP` | `ltr` |
| Arabic | `ar` | `rtl` |

## Content directories

Each language gets its own content root:

```txt
content/
  en/
  fr/
  ja/
  ar/
```

Use `defaultContentLanguageInSubdir = true` so translated URLs stay language-prefixed and predictable.

## Adding a language

Checklist for a new language (example: German `de`):

1. **Declare the language** in `hugo.toml`. `contentDir` is not optional decoration: without it Hugo reads `content/` as the content root and your `content/de/…` pages publish under doubled paths (`/de/de/…`). `direction` drives `dir="rtl"` layout; `label`/`locale` feed the switcher and `<html lang>`.

   ```toml
   [languages.de]
   label = "Deutsch"
   locale = "de-DE"
   direction = "ltr"
   weight = 5
   contentDir = "content/de"
   ```

2. **Create the content tree** `content/de/docs/latest/…` mirroring the default language's structure. Translated trees only need to track the **current** version; archived trees may exist in the default language only (see [Versioning](/en/docs/latest/versioning/)).
3. **Seed the UI strings**: copy `i18n/en.yaml` (89 keys) to `i18n/de.yaml` and translate the values. Untranslated keys render the English source text in the interim (the theme's `i18n … | default` fallbacks), so the site stays usable while translation proceeds.
4. **Menus are per-language.** Header and footer menu entries (including footer column titles) are defined under each `[languages.<code>]` block so `pageRef`s resolve inside that language's tree — the example site's `hugo.toml` shows the pattern for its four languages. A language without a header menu shows the logo only.

## Translation behavior

Set `translationStatus` in a translated page's front matter to flag its state. The values `machine`, `draft`, and `needs-review` (case-insensitive) render the translation-warning banner; any other value (or none) renders nothing:

```toml
translationStatus = "machine"
```

When a page does not exist in a target language, switchers degrade/target as follows:

- **Language switcher:** exact page in the target language → the same page's parent section → that language's current-version root. (If the target language has no such version tree, the option is omitted.)
- **Version switcher:** exact page in the target version → a sibling page with the same file name under the same parent → the target version root (set `docs.versions.warnUnresolved = true` while pruning/renaming pages to surface these fallbacks at build time).

{{< details title="What the example site demonstrates" open=true >}}
- `lang` and `dir` on the root `<html>`
- language switcher placement in the sidebar
- Arabic RTL layout and code blocks that remain LTR
- translation-aware page navigation
{{< /details >}}

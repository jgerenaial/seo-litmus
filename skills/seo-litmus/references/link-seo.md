# Link SEO

Based on Google's link best practices [S1]. Check every audited page against this file
and give recommendations.

## How to check

1. Run `scripts/audit.mjs`. It reads the links in the page HTML (after JavaScript when a
   browser is used).
2. Search the components for click handlers that navigate (`onClick` with `navigate`,
   `router.push`, `window.location`). They do not show in the HTML.
3. Read the link texts in context and judge the rest. Do not edit files before approval.

## Rules

| Rule | Checked by |
| --- | --- |
| Links are `<a href>` with a URL a crawler can request; no `javascript:` | Script |
| No other element acts as a link (`href` on `<span>`, `role="link"`, navigating click handler) | Script (HTML) + agent (code) |
| Do not load different content by URL fragment (`#/`) | Script [S65] |
| Every link has anchor text; image links have descriptive `alt` (`title` is only a fallback) | Script |
| Anchor text is descriptive, not "click here" or "read more" | Script (English and Georgian list), agent |
| Anchor text is reasonably concise and fits both pages | Script (length hint), agent |
| No keyword stuffing in anchor text | Agent |
| Links are not chained next to each other; surrounding text gives context | Agent |
| Every page you care about is linked from at least one other page | Script (audited pages only), agent |
| Link to other sites where it helps the reader, e.g. to cite sources | Agent |
| `rel="sponsored"` or `nofollow` for paid links, `ugc` or `nofollow` for user-added links, `nofollow` only for sources you do not trust | Agent |
| Anchor text inserted by JavaScript appears in the rendered HTML (URL Inspection tool) | Script with a browser, developer in Search Console |

## Owner decisions: ask, do not guess

- Whether a link is paid or an affiliate link.
- Whether an external source is trusted.

## Report format

| Page | Link | Problem | Recommendation |
| --- | --- | --- | --- |

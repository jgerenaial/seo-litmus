# Analytics triage

Work only from exports or screens the developer provides. Never estimate missing numbers.
Sources are in [sources.md](sources.md).

## Search Console
1. Page indexing: group URLs by reason before fixing. [S37]
   - "Page with redirect": expected for redirected URLs; check sitemap and links.
   - "Duplicate, Google chose different canonical": compare content and canonical signals.
   - "Crawled - currently not indexed": not necessarily an error; review page value.
2. Confirm single URLs with URL Inspection. [S37]
3. Generative AI performance report: clicks and impressions for AI Overviews and AI
   Mode. It may be missing for properties with few impressions or excluded from the
   features. [S38]

4. Settings > Search generative AI: ask the developer which value is set. Including the
   site is the default; an excluded site is not shown in AI Overviews, AI Mode or
   generative AI features in Discover. A child property can inherit the value. Change it
   only if the owner decides to. [S63] [S15]

## Semrush Site Audit
- Fix errors first, then warnings. Errors weigh more in Site Health. [S39]
- Notices do not change the score; judge them individually. [S40]
- A finding is a lead: reproduce it on the live page before changing code. [P]

## Backlinks
- Review flagged links manually before removal or disavow. [S41]
- Disavow is an advanced tool; wrong use can harm search performance. [S42]

## AI visibility
- Track mentions (brand in an answer) and cited pages (your URL used) separately. [S43]
- Do not chase inauthentic mentions. [S15]

## Report format

| Finding | Evidence | Impact | Fix | Status |
| --- | --- | --- | --- | --- |
| `<issue>` | `<URL, file or export row>` | `<high/medium/low>` | `<change>` | proposed |

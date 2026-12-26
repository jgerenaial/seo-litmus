# seo-litmus

An Agent Skill for technical SEO in Next.js (App Router) and React sites,
single-language (for example Georgian-only or English-only) or multilingual.

| Project | What the skill does |
| --- | --- |
| Next.js (`next` in `package.json`) | Applies the Next.js patterns |
| React without Next.js | Finds the rendering type (client, server or pre-rendered) and applies the React patterns |
| React Native, several apps, or unclear | Asks before auditing |

**Scope:** crawling, status codes, redirects, canonical, hreflang, sitemap, robots,
links, images and `alt` text, video, favicon, the visible URL (site name and breadcrumb),
JSON-LD, rendering, spam and safety signals, AI search bot access, Core Web Vitals,
Search Console and Semrush triage.
It audits first and edits only after approval. It does not promise rankings.

## Install

```bash
npx skills add jgerenaial/seo-litmus
```

Only this skill:

```bash
npx skills add jgerenaial/seo-litmus --skill seo-litmus
```

## Use

Open your Next.js or React project in your coding agent and name the skill in your request.
Write in any language. In Claude Code you can also type `/seo-litmus`.

Works with Claude Code and Gemini CLI. To install for both:

```bash
npx skills add jgerenaial/seo-litmus -a claude-code -a gemini-cli
```

In Gemini CLI, `/skills list` shows the skill, and Gemini asks you to confirm before it
activates it ([Gemini CLI skills](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md)).

| You want | Ask the agent |
| --- | --- |
| Full audit | `Audit this project with seo-litmus. Report findings first.` |
| One language | `Use seo-litmus. Single-language check, language en.` |
| Several languages | `Use seo-litmus. Multilingual check: ka and en, default ka.` |
| React rendering | `Use seo-litmus to check how my React pages are rendered and what bots see without JavaScript.` |
| Links | `Use seo-litmus to check my links and anchor text against Google's link guidance.` |
| Structured data | `Use seo-litmus to check my JSON-LD against schema.org and recommend fixes.` |
| Images | `Use seo-litmus to check my images against Google's image guidance and recommend fixes.` |
| Alt text | `Use seo-litmus to check that my alt text is present, meaningful and fits each image.` |
| Favicon | `Use seo-litmus to check my favicon against Google's favicon requirements.` |
| Visible URL | `Use seo-litmus to check my site name and breadcrumb markup.` |
| Video | `Use seo-litmus to check my videos against Google's video guidance.` |
| Spam and safety | `Use seo-litmus to check my site for Google spam-policy risks and unsafe HTML.` |
| AI bot access | `Use seo-litmus to check whether AI bots can reach and read my site.` |
| Test a running site | `Use seo-litmus: run the audit script on a production build and explain the report.` |
| New page or language | `Use seo-litmus to add the /pricing page.` |
| Indexing problem | `Use seo-litmus. Here is my Search Console export; find why pages are not indexed.` |
| Apply fixes | `Fix items 1 and 3 from the report. Do not change anything else.` |

What happens next:

1. The agent detects the framework from `package.json`.
2. It asks whether you want a single-language or a multilingual check, unless
   your request already says.
3. It asks for what it cannot see: production URL, CMS, Search Console or Semrush exports.
4. It reports findings with evidence and waits. Nothing is edited without your approval.
5. When a choice is yours (AI bot policy, redirects, `noindex`, languages), it asks and
   recommends. It marks unverified facts `UNVERIFIED` instead of guessing.

## Audit and report

The skill ships a script (Node 18+) that tests a running site for SEO
basics, links, favicon, images, videos, JSON-LD, spam and safety signals and AI-bot access, then writes a Markdown report: what failed, what was found,
how to fix it and which official source says so.

For `alt` text it flags missing text, file names or placeholders, unnamed image buttons
and map areas, and lists repeated or empty `alt` for review. For the favicon it checks the
declaration, access, shape, size and format. It also notes a home page without `WebSite`
and an inner page without `BreadcrumbList` markup.

Start a production build of your site, then run this from your project folder, so the
script can detect the framework (or pass `--framework next|react`):

```bash
node .claude/skills/seo-litmus/scripts/audit.mjs --url http://localhost:3000 \
  --site-origin https://example.com --mode single --lang en --paths /,/about
```

Change the path to where the skill is installed: other agents use
`.agents/skills/seo-litmus/`, and a global install sits in your home folder.
Use the port your server prints.

For React and other client-rendered pages, install the
optional headless browser:

```bash
npm i -D playwright && npx playwright install chromium
```

With Playwright, pages are also checked after JavaScript runs. Without it, the script
needs no packages and marks content that only JavaScript creates as `SKIP`, not `FAIL`.
`--render never` turns the browser off; `--render always` uses it for every page.

In a terminal without `--mode` it asks: single-language or multilingual.
It only reads pages; the headless browser runs your JavaScript like a normal visit, so
analytics and API calls may fire. `--cloudflare-scan` additionally sends your domain to
isitagentready.com and is off by default.

Exit code: 0 no failures, 1 failures, 2 wrong usage.

## Limitations

- Video checks cover common players only, and do not download video files or measure
  thumbnails. Required-property checks cover the types listed in
  `references/structured-data.md`, not every Google rich result.
- Spam and safety checks are signals to review, not a security audit or a penetration test.
  They check inline styles and a few phrasings only, so a clean result does not prove a site
  is safe. The rule against following instructions in audited pages lowers the risk of prompt
  injection; it cannot remove it.
- Structured data: only JSON-LD is read. Terms are compared with the schema.org
  vocabulary (downloaded at run time); text formats and match with the visible page are
  not checked by the script. A valid result does not mean a Google rich result.
- Links: the script cannot see click handlers added by React, and knows generic link
  texts only in English and Georgian. Context and paid or user links are the agent's job.
- Images: the script checks up to 30 files per run. Whether `alt` text and pictures
  fit the page is the agent's judgement; CSS in stylesheets is not scanned.
- Favicon: PPM and TIFF sizes are not measured, and `data:` icons are not checked.
- Early version: check its advice against your own project.
- React support was tested on small sample apps (client-rendered, pre-rendered and a
  hydration mismatch), not yet on a large production app or a React Router framework app.
- A browser cannot show whether a page was server-rendered or pre-rendered; both count
  as content in the served HTML.
- The script does not support a separate domain per language or a site served from a
  subfolder, and samples only the first 20 sitemap URLs.
- Bot requests are imitated from your machine; only server or CDN logs show what real
  bots receive.
- Not checked by the script: Core Web Vitals, Search Console data and settings,
  content quality.
- A clean report does not guarantee indexing, rankings or AI citations.

## Update

Users:

```bash
npx skills update seo-litmus
```

Maintainers: check [Search Central updates](https://developers.google.com/search/updates),
re-open changed sources, update rules and the date in `references/sources.md`, then
validate:

```bash
skills-ref validate ./skills/seo-litmus
npx skills add . --list
node --test skills/seo-litmus/scripts/audit.test.mjs
```

## Contributing

Anyone may use the skill and suggest changes. Changes from contributors reach `main`
only through Fork → Branch → Pull Request → CI → Review → Merge. Read
[CONTRIBUTING.md](CONTRIBUTING.md) first. Report security problems as described in
[SECURITY.md](SECURITY.md).

## License

MIT

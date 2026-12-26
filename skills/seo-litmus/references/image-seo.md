# Image SEO

Based on Google's image guidance [S82] [S83] and, for decorative images, W3C [S84].
Check every audited page against this file and give recommendations.

## How to check

1. Run `scripts/audit.mjs`. It covers what can be measured.
2. Read the pages (rendered output or components) and judge the rest yourself.
3. Give recommendations per image or component. Do not edit files before approval.

## Rules

| Rule | Checked by | Source |
| --- | --- | --- |
| Embed content images with `<img>`; Google does not index CSS images | Script (inline styles only) + agent (stylesheets, classes) | [S82] |
| Every `<img>` has a fallback `src`, also with `srcset` or in `<picture>` | Script | [S82] |
| Format is BMP, GIF, JPEG, PNG, WebP, SVG or AVIF; extension matches it | Script | [S82] |
| Images load and robots.txt allows them | Script | [S82] [S83] |
| Informative images have `alt` | Script (presence), agent (meaning) | [S82] |
| Decorative images use `alt=""` | Agent | [S84] |
| `alt` is useful, fits the page, no keyword stuffing | Agent | [S82] |
| `alt` is not a file name or placeholder such as "image" or "picture 1" | Script | [S104] |
| `<input type="image">` has `alt` that says what the button does | Script (presence), agent (meaning) | [S105] |
| Each `<area>` of an image map has `alt` with its purpose | Script (presence), agent (meaning) | [S106] |
| Repeated words, one `alt` on several images, and empty `alt` are listed for review | Script (note only) | [S82] [S84] |
| Inline `<svg>` that carries meaning has a `<title>` | Agent | [S82] |
| Short, descriptive file names; translate them for localized images | Script (generic names), agent | [S82] |
| Image sits near relevant text, on a relevant page; captions where useful | Agent | [S82] |
| Sharp, high-quality, optimized and responsive | Script (size heuristic), agent | [S82] |
| The same image keeps the same URL across pages | Agent | [S82] |
| Preferred image (`og:image`, `primaryImageOfPage` or main entity `image`) is relevant, high resolution, not a logo, no text, no extreme aspect ratio | Script (presence, loads), agent (content) | [S82] |
| Structured data types that show images need the `image` property | Agent, see [structured-data.md](structured-data.md) | [S82] |
| Page title and description are good | Script + agent | [S82] |
| Image sitemap helps discovery; CDN URLs are allowed (verify that domain in Search Console) | Script (presence) | [S83] |

## Is the `alt` in the right place? [S107]

Decide for each image, in this order:

| Image | `alt` |
|---|---|
| Is a link or button, unclear without the image | The destination or action |
| Shows text that appears nowhere else | That text |
| Adds meaning to the page | Short description of that meaning |
| Chart or complex graphic | Short label, with the full information elsewhere on the page |
| Only repeats nearby text, or is pure decoration | `alt=""` |

## Judging what the script cannot

- Open the image files (or ask the developer) before saying what they show. If you
  cannot see an image, mark its `alt` review `UNVERIFIED`.
- Suggest `alt` text only from what is visible in the image and the page, in the page
  language. Do not invent names, places or product details.

## Owner decisions: ask, do not apply

- Opting out of Google Images inline linking, or removing images from search. [S82]
- SafeSearch labelling, if the site has explicit content. [S82]

## Report format

| Page | Image | Problem | Recommendation | Source |
| --- | --- | --- | --- | --- |

## Favicon in Google Search [S103]

The small site icon shown next to a result. A favicon is not guaranteed to appear even when
every rule below is met.

### Requirements

| Item | Google's rule |
|---|---|
| Declaration | `<link rel="icon" href="/favicon.ico">` in the header of the home page |
| `rel` values | `icon`, `shortcut icon`, `apple-touch-icon`, `apple-touch-icon-precomposed` |
| Shape | Square (1:1) |
| Minimum size | 8x8 px |
| Recommended size | Larger than 48x48 px |
| Formats | BMP, GIF, ICO, PNG, JPEG, PPM, TIFF |
| Crawling | Googlebot can crawl the home page, Googlebot-Image can crawl the icon file |
| URL | Stable; do not change it often. It may be on another host, such as a CDN |
| Scope | One favicon per hostname, not per subdirectory |

### Recommendations

- Provide a square icon larger than 48x48 px in one of the listed formats.
- SVG and WebP are not in Google's list: keep them only beside a listed format.
- Make the icon represent the brand. Google replaces inappropriate icons with a default one.
- After a change, allow days to weeks for recrawling. The home page can be submitted with
  the URL Inspection tool.

### Checked by the script

Declaration, file loads, `robots.txt`, square, minimum size, format, and the 48x48 px advice.
PPM and TIFF sizes are not measured. `data:` icons are not checked. Brand fit and URL
stability are for the agent or the developer to judge.

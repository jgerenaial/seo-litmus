# Video SEO

Applies to pages with a video. Eligibility never guarantees a video result. [S95]

## Checked by the script

| Check | Level | Source |
| --- | --- | --- |
| `VideoObject` or Open Graph metadata is present | INFO | [S95] |
| `<video>` without `poster` and without structured data | INFO | [S95] |
| `data:` URL or unsupported file type | WARN | [S95] |
| Declared thumbnails load, in a supported format, not blocked by robots.txt | WARN | [S95] |
| Same-origin video files are not blocked by robots.txt (files are not downloaded) | WARN | [S95] |
| Video sitemap entries | INFO | [S97] |
| `VideoObject` has `name`, `thumbnailUrl`, `uploadDate` | WARN | [S96] |

The script finds `<video>`, `<embed>`, `<object>`, `VideoObject`, and YouTube, Vimeo,
Dailymotion and Facebook players. Add `--render always` for videos added by JavaScript.

## Checked by the agent

- Each video that should appear in video features has a watch page: an indexed page whose
  main purpose is that one video, with a unique title and description. [S95]
- The video is embedded, not hidden behind other elements. [S95]
- It does not need a click, swipe or typing to load, and is not loaded by URL fragment. [S95]
- Title, description and thumbnail are unique per video and match the content, with the
  same thumbnail URL in every metadata source. [S95]
- Thumbnail is at least 60x30 px (larger preferred), with at least 80% of pixels nearly
  opaque. [S95]
- Video file and thumbnail URLs are stable, not quickly expiring CDN links. [S95]
- Removed or expired videos: 404, `noindex`, or an expiry date. [S95]
- Optional features: key moments (`Clip`, `SeekToAction`) and the live badge
  (`BroadcastEvent`), each with its own required properties. [S96]

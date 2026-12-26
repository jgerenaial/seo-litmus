# Next.js patterns (conditional)

Applies to the App Router. `next-intl` is needed only for multilingual sites. Sources are in [sources.md](sources.md).
Replace `<...>` placeholders.

## Contents
- [Behaviour to know](#behaviour-to-know)
- [Metadata helper](#metadata-helper)
- [Sitemap](#sitemap)
- [Robots](#robots)
- [Private section](#private-section)
- [Routing](#routing)

## Behaviour to know
- Nested metadata is merged shallowly: a child `openGraph` or `robots` replaces the
  parent object. [S25]
- Metadata can stream after the initial UI. Check what a bot receives; `htmlLimitedBots`
  controls which user agents get blocking metadata. [S25]
- `headers()` opts a route into dynamic rendering. Do not call it in the root layout
  unless the whole site must be dynamic. [S26]
- `permanentRedirect()` serves 308 (303 for form submissions in Server Actions). [S27]
- `notFound()` adds a `noindex` meta tag. [S28]
- Static or ISR pages: set `revalidate` to match how often content changes. [S29]
- Hydration errors mean server and browser rendered different trees; fix them so both
  show the same content. [S30]

## Metadata helper

```ts
// src/lib/seo.ts
import type { Metadata } from "next";

export const SITE_URL = "<SITE_URL>";
export const DEFAULT_LOCALE = "<DEFAULT_LOCALE>";
// Single-language: keep one entry. Multilingual: add the others.
export const LOCALES: readonly string[] = [DEFAULT_LOCALE];

export function localeUrl(locale: string, path = "") {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  return `${SITE_URL}${prefix}${path}`;
}

export function languageAlternates(path = "") {
  if (LOCALES.length < 2) return undefined; // no hreflang for one language
  return {
    ...Object.fromEntries(LOCALES.map((l) => [l, localeUrl(l, path)])),
    "x-default": localeUrl(DEFAULT_LOCALE, path),
  };
}

export function pageMetadata(input: {
  locale: string;
  path?: string;
  title: string;
  description: string;
}): Metadata {
  const { locale, path = "", title, description } = input;
  const url = localeUrl(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "<SITE_NAME>",
      images: [`${SITE_URL}/<OG_IMAGE>`],
    },
  };
}
```

## Sitemap

```ts
// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { LOCALES, languageAlternates, localeUrl } from "@/lib/seo";

// lastModified is the real content change date, never "now".
const PAGES = [{ path: "", updated: "<YYYY-MM-DD>" }];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, updated }) =>
    LOCALES.map((locale) => ({
      url: localeUrl(locale, path),
      lastModified: updated,
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
```

## Robots

Use this or `public/robots.txt`, not both. Do not disallow pages that rely on `noindex`.

```ts
// src/app/robots.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
```

`Google-Extended` is a robots.txt token without its own user-agent string. [S31]

## Private section

Single-language sites use `src/app/<private>/` (no `[locale]` segment).

```tsx
// src/app/[locale]/<private>/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
```

Protect private data with authentication.

## Routing

Multilingual only. A single-language site skips this section and sets
`<html lang="<DEFAULT_LOCALE>">` in the root layout.

```ts
// src/i18n/routing.ts
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["<DEFAULT_LOCALE>", "<SECOND_LOCALE>"],
  defaultLocale: "<DEFAULT_LOCALE>",
  localePrefix: "as-needed",
  localeDetection: false,
});
```

[C] Next.js 16 renamed the `middleware` file convention to `proxy`: use `src/proxy.ts`
(`middleware.ts` up to Next.js 15). The next-intl import is still
`next-intl/middleware`. Check the project's Next.js version first. [S64] [S32]

The next-intl proxy also sends `hreflang` in a `Link` header. Keep it equal to the HTML and
sitemap, or set `alternateLinks: false`. [S32] [S33]

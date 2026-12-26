# React patterns (without Next.js)

For projects that use `react` and `react-dom` without Next.js. Every rule cites a
source in [sources.md](sources.md). Check the installed versions before using an API.

## Contents

- [Find the rendering type](#find-the-rendering-type)
- [Titles, meta and canonical](#titles-meta-and-canonical)
- [Links and routes](#links-and-routes)
- [Status codes and missing pages](#status-codes-and-missing-pages)
- [Server rendering and hydration](#server-rendering-and-hydration)
- [React Router framework mode](#react-router-framework-mode)
- [Vite](#vite)
- [Before and after JavaScript](#before-and-after-javascript)

## Find the rendering type

Confirm in the code and in the served HTML, not from the package list alone.

| Type | Signs | Served HTML |
| --- | --- | --- |
| Client-rendered (SPA) | `createRoot`; React Router `ssr: false` | Little or no page content [S48] |
| Server-rendered (SSR) | `renderToPipeableStream`, `renderToReadableStream`, `hydrateRoot`; React Router `ssr: true` | Page content [S70] [S72] |
| Pre-rendered (static) | `react-dom/static` `prerender`; React Router `prerender` | Page content for the listed URLs [S71] [S73] |

One site can mix types, so check each public route.

- React recommends a framework for new apps. Do not migrate a project without the
  owner's decision. [S78]
- Google renders JavaScript, but server rendering or pre-rendering is still a good
  idea because not all bots run it. [S48]
- Dynamic rendering (other HTML for bots) is a workaround, not the recommended
  solution. [S81]

## Titles, meta and canonical

React 19 moves `<title>`, `<meta>` and `<link>` into `<head>` from any component.
[S66] [S67] [S68] On older React, use the head API of the framework or library in use.

```tsx
<title>{`${product.name} | ${siteName}`}</title>
<meta name="description" content={product.summary} />
<link rel="canonical" href={`${SITE_URL}/products/${product.slug}`} />
```

- Render one `<title>` at a time, with a single string. [S66]
- Set the canonical in the served HTML when possible. If JavaScript sets it, keep it
  equal to the original HTML and have only one. [S48]
- A `noindex` in the served HTML may stop Google from running JavaScript, so removing
  it with JavaScript may not work. [S48]
- JavaScript may set titles, descriptions and JSON-LD for Google. [S48] Bots that do
  not run JavaScript will not see them.

## Links and routes

- Every navigation is an `<a href>` with a real path. [S1]
- Use the History API, never `#/` fragments, to load different content. [S48] [S65]
- Content must not depend on cookies, Local Storage or permission prompts; Google does
  not keep them between page loads. [S65]

## Status codes and missing pages

- Server-rendered: send a real 404. [S2]
- Client-rendered: redirect with JavaScript to a URL the server answers with 404, or
  add `<meta name="robots" content="noindex">` to the error view. [S48] [S65]
- SPA hosting directs every URL to `index.html`. [S74] Valid routes need that, but
  unknown URLs then return 200 too, so handle them as above.

## Server rendering and hydration

- The client's first render must match the server HTML. Treat mismatches as bugs.
  Common causes: `typeof window` checks or browser-only APIs during render, and
  different data on server and client. [S69]
- Once streaming starts, the status code cannot change. Decide 404 or 500 before
  piping. [S70]
- `onAllReady` gives crawlers and static generation the finished HTML. [S70]
  `prerender` waits for Suspense data. [S71]

## React Router framework mode

- `ssr: true` renders on the server; `ssr: false` is SPA mode. [S72]
- `prerender` writes static HTML for listed URLs. `prerender: true` skips dynamic
  paths such as `/blog/:slug`; list them yourself. [S73]
- With `ssr: false`, serve the SPA fallback for routes that are not pre-rendered. [S74]
- Missing data: `throw data("Not Found", { status: 404 })` in a server loader. [S75]
  SPA mode has no runtime server, so use the client-rendered rule above. [S74]
- With React 19, the docs recommend built-in `<title>` and `<meta>` over the route
  `meta` export. [S76]

## Vite

Vite's SSR API is low level: your server injects the rendered HTML and sets the status
code. [S77] The guide's example sends 200 for every URL, so add 404 handling. [S2]

## Before and after JavaScript

`scripts/audit.mjs` reads the served HTML and, with Playwright installed, the page
after JavaScript. [S79] [S80] For Google's own view use URL Inspection or the Rich
Results Test. [S65]

# Structured data

Sources are in [sources.md](sources.md).

## Contents
- [Rules](#rules)
- [Schema.org vocabulary check](#schemaorg-vocabulary-check)
- [Google required properties check](#google-required-properties-check)
- [Entity graph template](#entity-graph-template)
- [CMS field mapping](#cms-field-mapping)
- [Safe rendering](#safe-rendering)
- [Validation](#validation)

## Rules
- Only visible, accurate content. No invented ratings, reviews, prices or authors. [S16]
- Use the most specific applicable type. [S16]
- `Organization` has no required properties; add what applies. [S34]
- `BreadcrumbList` needs at least two `ListItem`s. [S35]
- `WebSite` needs `name` and `url`, on the domain root home page only. [S20]
- `SoftwareApplication` is eligible only with all required properties. [S24]

## Schema.org vocabulary check

`scripts/audit.mjs` compares each JSON-LD block with the official vocabulary file,
downloaded from schema.org [S86] (`--vocab <file>` to use a local copy, `--vocab off`
to skip). No site data is sent.

| Finding | Level | Basis |
| --- | --- | --- |
| Type, property or `https://schema.org/...` value that does not exist | WARN | [S86] |
| Term in the attic (retired): do not use | WARN | [S85] |
| Pending term: may still change | INFO | [S85] |
| Superseded term: use the newer one | INFO | [S86] |
| Property not listed for the type | INFO | [S87] |
| Object type not among the property's expected types | INFO | [S87] |

The data model treats type and property associations as guidelines, accepts text where
a `Thing` is expected, and allows `Role` and `URL` with any property [S87]. Do not
report these as errors. `-input` and `-output` suffixes annotate actions [S88].

Not checked by the script: text formats (dates, numbers, URLs), Microdata and RDFa,
whether values match the visible page. The agent
compares values with the page and applies the Google rules above.

## Visible URL in Search results [S108]

| Part | What it is | What influences it |
| --- | --- | --- |
| Domain | The site's address | The domain name; `WebSite` states the preferred site name [S20] |
| Breadcrumb | The page's position in the site hierarchy | `BreadcrumbList` [S35] |

The script notes a home page without `WebSite` and an inner page without `BreadcrumbList`
in JSON-LD. Both are notes, not errors. The agent judges whether the trail matches the real
hierarchy and the visible navigation.

## Google required properties check

The script warns when a property Google requires for a rich result is missing. The page
stays valid JSON-LD; it is only not eligible. Never invent a value to silence a warning.

| Type | Required | Source |
| --- | --- | --- |
| `VideoObject` | `name`, `thumbnailUrl`, `uploadDate` | [S96] |
| `BreadcrumbList` | two or more `ListItem` with `position`, `name`, `item` (not needed on the last) | [S35] |
| `Event` | `name`, `startDate`, `location`, `location.address` | [S98] |
| `JobPosting` | `title`, `description`, `datePosted`, `hiringOrganization`, `jobLocation` (or `jobLocationType: TELECOMMUTE`) | [S99] |
| `LocalBusiness` | `name`, `address` | [S100] |
| `Recipe` | `name`, `image` | [S101] |
| `Product` (product snippet) | `name`, and `review`, `aggregateRating` or `offers` | [S102] |
| `SoftwareApplication` | `name`, `offers.price`, and `aggregateRating` or `review` | [S24] |
| `WebSite` (site name) | `name`, `url` | [S20] |

`Article` and `Organization` have no required properties. Only top-level nodes,
`mainEntity` and `VideoObject` are judged, by exact type name. Subtypes, merchant
listings, other types, Microdata and RDFa are for the agent: open the type's page in the
[Search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) [S19]
and test with the Rich Results Test. Do not create empty pages only to hold structured
data. [S17]

## Entity graph template

One node per entity, linked by `@id`. Do not repeat a node in layout and page.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "<SITE_URL>/#organization",
      "name": "<ORG_NAME>",
      "url": "<SITE_URL>/",
      "logo": "<SITE_URL>/<LOGO>"
    },
    {
      "@type": "WebSite",
      "@id": "<SITE_URL>/#website",
      "name": "<SITE_NAME>",
      "url": "<SITE_URL>/",
      "publisher": { "@id": "<SITE_URL>/#organization" }
    }
  ]
}
```

Other pages:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "<PAGE_URL>#webpage",
      "url": "<PAGE_URL>",
      "name": "<PAGE_TITLE>",
      "inLanguage": "<LOCALE>",
      "isPartOf": { "@id": "<SITE_URL>/#website" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "<PAGE_URL>#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "<HOME_LABEL>", "item": "<LOCALE_HOME_URL>" },
        { "@type": "ListItem", "position": 2, "name": "<PAGE_TITLE>", "item": "<PAGE_URL>" }
      ]
    }
  ]
}
```

## CMS field mapping

Fill in for `<CMS_NAME>`. Render nothing for an empty field; never substitute a guess.

| Property | CMS field | Shown on page as | If empty |
| --- | --- | --- | --- |
| `name` | `<CMS_TITLE_FIELD>` | heading | omit node |
| `description` | `<CMS_SUMMARY_FIELD>` | intro text | omit property |
| `inLanguage` | `<CMS_LOCALE_FIELD>` | page language | route locale |
| `image` | `<CMS_IMAGE_FIELD>` | visible image | omit property |
| `url` | route + slug per locale | address | omit node |

## Safe rendering

```tsx
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
```

Escaping `<` prevents script injection from content. [S36]

## Validation
1. Audit script for the vocabulary, then the Schema.org validator. [S18]
2. Google Rich Results Test only for types in the Search gallery. [S19]
3. Compare every value with the visible page.

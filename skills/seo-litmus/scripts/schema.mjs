/**
 * Checks JSON-LD against the official schema.org vocabulary file [S86].
 * Severity follows the schema.org data model [S87]: type and property associations are
 * guidelines rather than formal rules, so an unexpected combination is never an error.
 */
export const VOCABULARY_URL = "https://schema.org/version/latest/schemaorg-all-https.jsonld";

const list = (v) => (v === undefined ? [] : [v].flat());
// "schema:Organization", "https://schema.org/Organization" -> "Organization"
const short = (id) => String(id).replace(/^(schema:|https?:\/\/schema\.org\/)/, "");

export function indexVocabulary(document) {
  const terms = new Map();
  for (const node of document["@graph"] ?? []) {
    if (!String(node["@id"]).startsWith("schema:")) continue;
    const ids = (key) => list(node[key]).map((x) => short(x["@id"] ?? x));
    const kinds = list(node["@type"]);
    terms.set(short(node["@id"]), {
      property: kinds.includes("rdf:Property"),
      type: kinds.includes("rdfs:Class"),
      memberOf: kinds.filter((k) => k.startsWith("schema:") && k !== "schema:DataType").map(short),
      parents: ids("rdfs:subClassOf"),
      domain: ids("schema:domainIncludes"),
      range: ids("schema:rangeIncludes"),
      supersededBy: ids("schema:supersededBy"),
      section: ids("schema:isPartOf")[0] ?? "",
    });
  }
  return terms;
}

const isSchemaUrl = (v) => typeof v === "string" && /^https?:\/\/schema\.org\/?$/.test(v);
// true when terms without a prefix belong to schema.org in this context
function usesSchema(context) {
  return list(context).some((c) => isSchemaUrl(c) || isSchemaUrl(c?.["@vocab"]));
}

export function checkJsonLd(data, terms) {
  const found = { unknown: new Set(), retired: new Set(), pending: new Set(), superseded: new Set(), domain: new Set(), range: new Set(), context: false };

  const ancestors = (type, seen = new Set()) => {
    if (!seen.has(type)) {
      seen.add(type);
      for (const parent of terms.get(type)?.parents ?? []) ancestors(parent, seen);
    }
    return seen;
  };
  const status = (name, term) => {
    if (term.section.includes("attic.schema.org")) found.retired.add(name);
    else if (term.section.includes("pending.schema.org")) found.pending.add(name);
    if (term.supersededBy.length) found.superseded.add(`${name} → ${term.supersededBy.join(", ")}`);
  };

  function walk(node, inSchema, custom) {
    if (Array.isArray(node)) return node.forEach((item) => walk(item, inSchema, custom));
    if (!node || typeof node !== "object" || "@value" in node) return;
    if (node["@context"] !== undefined) {
      inSchema = usesSchema(node["@context"]);
      custom = new Set(list(node["@context"]).flatMap((c) => (typeof c === "object" ? Object.keys(c ?? {}) : [])));
      found.context ||= inSchema;
    }
    // Names with a foreign prefix or defined by the page's own context are not ours to judge.
    const ours = (name) => inSchema && !custom.has(name) && !short(name).includes(":");

    const types = list(node["@type"]).filter(ours).map(short);
    for (const type of types) {
      const term = terms.get(type);
      if (term?.type) status(type, term);
      else found.unknown.add(`type ${type}`);
    }
    const known = types.filter((t) => terms.get(t)?.type);
    const inherited = new Set(known.flatMap((t) => [...ancestors(t)]));

    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("@")) {
        if (key === "@graph" || key === "@list" || key === "@set") walk(value, inSchema, custom);
        continue;
      }
      if (!ours(key)) continue;
      // "query-input" and "-output" annotate an action's property [S88]
      const annotated = /-(input|output)$/.test(key);
      const name = short(key).replace(/-(input|output)$/, "");
      const term = terms.get(name);
      if (!term?.property) {
        found.unknown.add(`property ${name}`);
      } else {
        status(name, term);
        // Role wraps any property [S87]
        if (known.length && !annotated && !inherited.has("Role") && term.domain.length && !term.domain.some((d) => inherited.has(d)))
          found.domain.add(`${name} on ${types.join("+")}`);
        if (!annotated) {
          for (const item of list(value?.["@list"] ?? value)) {
            const given = list(item?.["@type"]).filter(ours).map(short).filter((t) => terms.get(t)?.type);
            const up = new Set(given.flatMap((t) => [...ancestors(t)]));
            // Role and URL may be used with all properties [S87]
            if (given.length && !up.has("Role") && !term.range.some((r) => up.has(r))) found.range.add(`${name}: ${given.join("+")} (expects ${term.range.join(", ")})`);
          }
        }
      }
      walk(value, inSchema, custom);
    }
    // Enumeration values written as full schema.org URLs must exist.
    for (const value of Object.values(node).flatMap(list)) {
      if (inSchema && typeof value === "string" && /^https?:\/\/schema\.org\/[A-Z]\w+$/.test(value)) {
        const term = terms.get(short(value));
        if (term) status(short(value), term);
        else found.unknown.add(`value ${short(value)}`);
      }
    }
  }
  walk(data, false, new Set());
  return Object.fromEntries(Object.entries(found).map(([k, v]) => [k, v instanceof Set ? [...v] : v]));
}

/* ---------- Google's required properties (eligibility for rich results) ---------- */
// Exact type names only; subtypes such as MusicEvent or Restaurant are left to the agent.
const REQUIRED = {
  VideoObject: { src: "S96", props: ["name", "thumbnailUrl", "uploadDate"] },
  BreadcrumbList: { src: "S35", props: ["itemListElement"] },
  Event: { src: "S98", props: ["name", "startDate", "location"] },
  JobPosting: { src: "S99", props: ["title", "description", "datePosted", "hiringOrganization"] },
  LocalBusiness: { src: "S100", props: ["name", "address"] },
  Recipe: { src: "S101", props: ["name", "image"] },
  Product: { src: "S102", props: ["name"], oneOf: ["review", "aggregateRating", "offers"] },
  SoftwareApplication: { src: "S24", props: ["name", "offers"], oneOf: ["aggregateRating", "review"] },
  WebSite: { src: "S20", props: ["name", "url"] },
};

const present = (v) => list(v).some((x) => x !== null && x !== "");
const isNode = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * Judges top-level nodes, their `mainEntity`, and every VideoObject. Other nested
 * nodes (e.g. the reviewed item inside a Review) follow their parent's rules.
 */
export function checkRequired(blocks) {
  const byId = new Map();
  const nodes = [];
  const visit = (node, top) => {
    if (Array.isArray(node)) return node.forEach((item) => visit(item, top));
    if (!isNode(node)) return;
    if (node["@id"]) byId.set(node["@id"], { ...byId.get(node["@id"]), ...node });
    nodes.push({ node, top });
    for (const [key, value] of Object.entries(node)) visit(value, key === "@graph" ? top : key === "mainEntity" && top);
  };
  visit(blocks, true);
  const resolve = (v) => (isNode(v) && v["@id"] ? byId.get(v["@id"]) : v);

  const missing = new Map(); // "Type: property" -> source
  const checked = new Set();
  const seen = new Set();
  for (const { node, top } of nodes) {
    const full = resolve(node);
    if (seen.has(full) || Object.keys(full).every((k) => k.startsWith("@"))) continue; // a reference
    for (const type of list(node["@type"] ?? full["@type"]).map(short)) {
      const rule = REQUIRED[type];
      if (!rule || (!top && type !== "VideoObject")) continue;
      seen.add(full);
      checked.add(type);
      const miss = (what) => missing.set(`${type}: ${what}`, rule.src);
      for (const prop of rule.props) if (!present(full[prop])) miss(prop);
      if (rule.oneOf && !rule.oneOf.some((prop) => present(full[prop]))) miss(rule.oneOf.join(" or "));
      if (type === "Event" && present(full.location) && !list(full.location).some((l) => present(resolve(l)?.address))) miss("location.address");
      if (type === "JobPosting" && !present(full.jobLocation) && full.jobLocationType !== "TELECOMMUTE") miss("jobLocation");
      if (type === "SoftwareApplication" && present(full.offers) && !list(full.offers).some((o) => present(resolve(o)?.price))) miss("offers.price");
      if (type === "BreadcrumbList") {
        const items = list(full.itemListElement).map(resolve);
        if (items.length === 1) miss("at least two ListItems");
        items.forEach((item, i) => {
          if (!present(item?.position)) miss("ListItem.position");
          if (!present(item?.name) && !present(resolve(item?.item)?.name)) miss("ListItem.name");
          if (i < items.length - 1 && !present(item?.item)) miss("ListItem.item");
        });
      }
    }
  }
  return { checked: [...checked], missing: [...missing].map(([what, src]) => ({ what, src })) };
}

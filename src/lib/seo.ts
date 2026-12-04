/**
 * Central SEO configuration for the Rupaka storefront.
 *
 * The site is a client-side rendered SPA, so document metadata is applied at
 * runtime whenever the active route changes. Static defaults for crawlers live
 * in `index.html`; this module keeps them in sync once React takes over.
 */

export const SITE_NAME = "Rupaka";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? "https://tokobaju-nine.vercel.app"
).replace(/\/$/, "");

export const DEFAULT_TITLE =
  "Rupaka — Everyday Apparel for Men, Women & Kids";

export const DEFAULT_DESCRIPTION =
  "Shop curated everyday apparel for men, women and kids at Rupaka — timeless tops, bottoms, dresses and accessories with secure checkout and order tracking.";

export const DEFAULT_IMAGE = `${SITE_URL}/brand/og-image.jpg`;

export interface PageSeo {
  title: string;
  description: string;
  /** Path (with query string) used for the canonical URL and og:url. */
  path?: string;
  image?: string;
  type?: "website" | "product" | "article";
  /** Keep transactional and admin pages out of search results. */
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

const META_IDS = {
  description: "meta-description",
  robots: "meta-robots",
  canonical: "link-canonical",
  ogTitle: "meta-og-title",
  ogDescription: "meta-og-description",
  ogUrl: "meta-og-url",
  ogType: "meta-og-type",
  ogImage: "meta-og-image",
  twitterTitle: "meta-twitter-title",
  twitterDescription: "meta-twitter-description",
  twitterImage: "meta-twitter-image",
  jsonLd: "page-structured-data",
} as const;

const upsertMeta = (id: string, attributes: Record<string, string>) => {
  const [[attributeKey, attributeValue]] = Object.entries(attributes);

  // Reuse the static tag rendered in index.html so the document never ends up
  // with two conflicting robots/description/OG tags.
  let element =
    document.head.querySelector<HTMLMetaElement>(`#${id}`) ??
    document.head.querySelector<HTMLMetaElement>(
      `meta[${attributeKey}="${attributeValue}"]`
    );

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  element.id = id;
  Object.entries(attributes).forEach(([key, value]) => {
    element!.setAttribute(key, value);
  });
};

const upsertCanonical = (href: string) => {
  let link =
    document.head.querySelector<HTMLLinkElement>(`#${META_IDS.canonical}`) ??
    document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }

  link.id = META_IDS.canonical;
  link.href = href;
};

const setJsonLd = (data?: Record<string, unknown> | null) => {
  const existing = document.getElementById(META_IDS.jsonLd);

  if (!data) {
    existing?.remove();
    return;
  }

  const script =
    (existing as HTMLScriptElement | null) ?? document.createElement("script");

  script.id = META_IDS.jsonLd;
  script.setAttribute("type", "application/ld+json");
  script.textContent = JSON.stringify(data);

  if (!existing) document.head.appendChild(script);
};

export const canonicalUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Applies a page's metadata to the document head: title, description, robots,
 * canonical link, Open Graph, Twitter card and optional JSON-LD.
 */
export const applySeo = (seo: PageSeo) => {
  if (typeof document === "undefined") return;

  const url = canonicalUrl(seo.path ?? "/");
  const image = seo.image ?? DEFAULT_IMAGE;

  document.title = seo.title;

  upsertMeta(META_IDS.description, {
    name: "description",
    content: seo.description,
  });
  upsertMeta(META_IDS.robots, {
    name: "robots",
    content: seo.noIndex
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large",
  });
  upsertMeta(META_IDS.ogTitle, { property: "og:title", content: seo.title });
  upsertMeta(META_IDS.ogDescription, {
    property: "og:description",
    content: seo.description,
  });
  upsertMeta(META_IDS.ogUrl, { property: "og:url", content: url });
  upsertMeta(META_IDS.ogType, {
    property: "og:type",
    content: seo.type ?? "website",
  });
  upsertMeta(META_IDS.ogImage, { property: "og:image", content: image });
  upsertMeta(META_IDS.twitterTitle, {
    name: "twitter:title",
    content: seo.title,
  });
  upsertMeta(META_IDS.twitterDescription, {
    name: "twitter:description",
    content: seo.description,
  });
  upsertMeta(META_IDS.twitterImage, {
    name: "twitter:image",
    content: image,
  });

  upsertCanonical(url);
  setJsonLd(seo.jsonLd);
};

/** Truncates long product copy so descriptions stay within SERP limits. */
export const truncate = (value: string, maxLength = 155) => {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
};

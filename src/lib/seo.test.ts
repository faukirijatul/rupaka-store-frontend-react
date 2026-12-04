import { describe, expect, it } from "vitest";

import { SITE_URL, applySeo, canonicalUrl, truncate } from "./seo";

const metaContent = (selector: string) =>
  document.querySelector(selector)?.getAttribute("content") ?? null;

describe("seo helpers", () => {
  it("builds absolute canonical URLs", () => {
    expect(canonicalUrl("/collection")).toBe(`${SITE_URL}/collection`);
    expect(canonicalUrl("about")).toBe(`${SITE_URL}/about`);
  });

  it("truncates long copy with an ellipsis", () => {
    const text = "a".repeat(200);

    expect(truncate(text, 20)).toHaveLength(20);
    expect(truncate(text, 20).endsWith("…")).toBe(true);
    expect(truncate("short", 20)).toBe("short");
  });

  it("applies title, description, canonical and Open Graph tags", () => {
    applySeo({
      title: "Collection — Rupaka",
      description: "Browse the catalogue",
      path: "/collection",
      image: "https://cdn.test/og.jpg",
      type: "product",
      jsonLd: { "@type": "Product", name: "Kaos" },
    });

    expect(document.title).toBe("Collection — Rupaka");
    expect(metaContent('meta[name="description"]')).toBe(
      "Browse the catalogue"
    );
    expect(metaContent('meta[name="robots"]')).toContain("index, follow");
    expect(metaContent('meta[property="og:type"]')).toBe("product");
    expect(metaContent('meta[property="og:image"]')).toBe(
      "https://cdn.test/og.jpg"
    );
    expect(
      document.querySelector('#link-canonical')?.getAttribute("href")
    ).toBe(`${SITE_URL}/collection`);
    expect(document.getElementById("page-structured-data")).not.toBeNull();
  });

  it("marks private pages as noindex and clears structured data", () => {
    applySeo({
      title: "Cart — Rupaka",
      description: "Your cart",
      path: "/cart",
      noIndex: true,
    });

    expect(metaContent('meta[name="robots"]')).toContain("noindex");
    expect(document.getElementById("page-structured-data")).toBeNull();
  });
});

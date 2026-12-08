export const SITE_NAME = "Rupaka";
export const DEFAULT_SITE_URL = "https://rupaka.fauki.com";
export const DEFAULT_TITLE = "Rupaka — Everyday Apparel for Men, Women & Kids";
export const DEFAULT_DESCRIPTION =
  "Shop curated everyday apparel for men, women and kids at Rupaka — timeless tops, bottoms, dresses and accessories with secure checkout and order tracking.";

export const STATIC_ROUTES = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
  },
  "/collection": {
    title: `Shop All Clothing Online — ${SITE_NAME}`,
    description:
      "Browse the full Rupaka catalogue: tops, bottoms, dresses and accessories for men, women and kids. Filter by category, sort by best sellers and check real stock.",
    path: "/collection",
  },
  "/about": {
    title: `About ${SITE_NAME} — Our Story and Mission`,
    description:
      "Rupaka is built around one idea: everyday clothing that is thoughtfully designed, honestly priced and easy to shop online.",
    path: "/about",
  },
  "/contact": {
    title: `Contact ${SITE_NAME} — Support and Careers`,
    description:
      "Questions about an order, sizing or returns? Reach the Rupaka support team by email or WhatsApp.",
    path: "/contact",
  },
} as const;

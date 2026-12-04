import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";

import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_URL,
  applySeo,
  truncate,
  type PageSeo,
} from "../lib/seo";
import { useAppSelector } from "../redux/hooks";
import type { Product } from "../types";

/** Routes that must never be indexed (account, checkout and admin areas). */
const NO_INDEX_ROUTES: Record<string, string> = {
  "/cart": "Shopping Cart",
  "/orders": "Your Orders",
  "/place-order": "Checkout",
  "/success": "Order Confirmation",
  "/profile": "Your Profile",
  "/login": "Sign In",
  "/register": "Create Account",
};

const STATIC_ROUTES: Record<string, PageSeo> = {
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
      "Questions about an order, sizing or returns? Reach the Rupaka support team by email or WhatsApp — we reply within one business day.",
    path: "/contact",
  },
};

const buildProductSeo = (product: Product, pathname: string): PageSeo => {
  const inStock = product.sizes?.some((size) => size.quantity > 0) ?? false;
  const image = product.image?.[0]?.url;
  const url = `${SITE_URL}${pathname}`;

  return {
    title: `${product.name} — ${SITE_NAME}`,
    description: truncate(
      product.description ||
        `Buy the ${product.name} at ${SITE_NAME}. ${product.category} / ${product.subCategory} with secure checkout and fast delivery.`
    ),
    path: pathname,
    type: "product",
    image,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          "@id": `${url}#product`,
          name: product.name,
          description: truncate(product.description, 300),
          sku: product._id,
          category: `${product.category} > ${product.subCategory}`,
          image: product.image?.map((img) => img.url) ?? [],
          brand: { "@type": "Brand", name: SITE_NAME },
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "IDR",
            price: product.price,
            availability: inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@id": `${SITE_URL}/#organization` },
          },
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${url}#breadcrumb`,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Collection",
              item: `${SITE_URL}/collection`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: url,
            },
          ],
        },
      ],
    },
  };
};


const buildCollectionSeo = (search: string): PageSeo => {
  const params = new URLSearchParams(search);
  const categories = params.getAll("category").filter(Boolean);
  const subCategories = params.getAll("subCategory").filter(Boolean);
  const query = params.get("search")?.trim() ?? "";

  if (query) {
    return {
      title: `Search results for “${query}” — ${SITE_NAME}`,
      description: truncate(
        `Products matching “${query}” at ${SITE_NAME}: tops, bottoms, dresses and accessories for men, women and kids.`
      ),
      path: `/collection?search=${encodeURIComponent(query)}`,
      // Search result pages duplicate the catalogue, so keep them out of the index
      noIndex: true,
    };
  }

  if (categories.length || subCategories.length) {
    const label = [...categories, ...subCategories].join(" & ");
    const queryString = search.startsWith("?") ? search : search ? `?${search}` : "";

    return {
      title: `${label} Collection — ${SITE_NAME}`,
      description: truncate(
        `Shop ${label.toLowerCase()} at ${SITE_NAME}. Curated everyday apparel with real-time stock, cash on delivery and secure card payment.`
      ),
      path: `/collection${queryString}`,
    };
  }

  return STATIC_ROUTES["/collection"]!;
};

/**
 * Keeps document metadata in sync with the active route.
 *
 * Mounted once per layout, so every page — public, account or admin — ships a
 * correct title, description, canonical URL and robots directive.
 */
const SeoManager = () => {
  const { pathname, search } = useLocation();
  const product = useAppSelector((state) => state.product.product);

  const seo = useMemo<PageSeo>(() => {
    if (pathname.startsWith("/admin")) {
      return {
        title: `Admin — ${SITE_NAME}`,
        description: "Rupaka administration area.",
        path: pathname,
        noIndex: true,
      };
    }

    if (pathname.startsWith("/product/")) {
      return product && pathname.includes(product._id)
        ? buildProductSeo(product, pathname)
        : {
            title: `Loading product — ${SITE_NAME}`,
            description: STATIC_ROUTES["/collection"]!.description,
            path: pathname,
            noIndex: true,
          };
    }

    if (pathname === "/collection") return buildCollectionSeo(search);

    const staticRoute = STATIC_ROUTES[pathname];
    if (staticRoute) return staticRoute;

    const noIndexLabel = NO_INDEX_ROUTES[pathname];
    if (noIndexLabel) {
      return {
        title: `${noIndexLabel} — ${SITE_NAME}`,
        description: `${noIndexLabel} page for ${SITE_NAME} customers.`,
        path: pathname,
        noIndex: true,
      };
    }

    return {
      title: `Page not found — ${SITE_NAME}`,
      description: "The page you are looking for does not exist.",
      path: pathname,
      noIndex: true,
    };
  }, [pathname, search, product]);

  useEffect(() => {
    applySeo(seo);
  }, [seo]);

  return null;
};

export default SeoManager;


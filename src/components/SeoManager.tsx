import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";

import {
  SITE_NAME,
  applySeo,
  truncate,
  type PageSeo,
} from "../lib/seo";
import { STATIC_ROUTES } from "../lib/seoContent";
import { buildProductSeo } from "../lib/productSeo";
import { useAppSelector } from "../redux/hooks";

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
      return product && pathname === `/product/${product._id}`
        ? buildProductSeo(product, pathname)
        : {
            title: `Loading product — ${SITE_NAME}`,
            description: STATIC_ROUTES["/collection"]!.description,
            path: pathname,
          };
    }

    if (pathname === "/collection") return buildCollectionSeo(search);

    const staticRoute = STATIC_ROUTES[pathname as keyof typeof STATIC_ROUTES];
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


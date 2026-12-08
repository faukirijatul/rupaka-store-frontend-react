import { SITE_NAME, SITE_URL, truncate, type PageSeo } from "./seo";
import type { Product } from "../types";

export const buildProductSeo = (product: Product, pathname: string): PageSeo => {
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
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Collection", item: `${SITE_URL}/collection` },
            { "@type": "ListItem", position: 3, name: product.name, item: url },
          ],
        },
      ],
    },
  };
};

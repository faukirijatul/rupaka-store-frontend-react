import axios from "axios";
import { useEffect, useState } from "react";

import Title from "./Title";
import ProductItem from "./ProductItem";
import type { Product, ProductsResponse } from "../types";

export interface RelatedProductsProps {
  category: string;
  subCategory: string;
  productId: string;
}

const RelatedProducts = ({
  category,
  subCategory,
  productId,
}: RelatedProductsProps) => {
  const [related, setRelated] = useState<Product[]>([]);

  useEffect(() => {
    const getRelated = async () => {
      try {
        const response = await axios.get<ProductsResponse>(
          `${import.meta.env.VITE_API_URL}/api/v1/products`,
          {
            params: {
              category,
              subCategory,
              limit: 11,
            },
          }
        );

        const products = Array.isArray(response.data?.products)
          ? response.data.products
          : [];

        setRelated(products.filter((p) => p._id !== productId));
      } catch (error) {
        console.error("Error fetching related products:", error);
        setRelated([]);
      }
    };

    getRelated();
  }, [category, subCategory, productId]);

  if (related.length === 0) return null;

  return (
    <div className="my-20">
      <div className="text-center text-xl py-2">
        <Title text1="RELATED" text2="PRODUCTS" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {related.map((product) => (
          <ProductItem
            key={product._id}
            productId={product._id}
            image={product.image?.[0]?.url ?? ""}
            name={product.name}
            price={product.price}
            sold={product.sold}
          />
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;

import api from '@/lib/api';
import type { ProductPayload, ProductQuery, ProductResponse, ProductsResponse } from '@/types';

export const createProduct = (productData: ProductPayload) => {
  const formData = new FormData();

  formData.append('name', productData.name);
  formData.append('description', productData.description);
  formData.append('price', String(productData.price));
  formData.append('weight', String(productData.weight ?? 250));
  formData.append('category', productData.category);
  formData.append('subCategory', productData.subCategory);
  formData.append('sizes', JSON.stringify(productData.sizes));

  productData.images.forEach((image) => {
    formData.append('images', image);
  });

  return api
    .post<ProductResponse>('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    .then((res) => res.data);
};

export const getAllProducts = (params?: ProductQuery) =>
  api.get<ProductsResponse>('/products', { params }).then((res) => res.data);

export const getProduct = (productId: string) =>
  api.get<ProductResponse>(`/products/${productId}`).then((res) => res.data);

export const deleteProduct = (productId: string) =>
  api.delete<ProductResponse>(`/products/${productId}`).then((res) => res.data);
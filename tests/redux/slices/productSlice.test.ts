import type { Product } from '@/types';
import { describe, expect, it, vi } from 'vitest';
import { createProduct, deleteProduct, getAllProducts, getProduct } from '@/redux/slices/productSlice';
import productReducer from '@/redux/slices/productSlice';
import type { ProductState } from '@/redux/slices/productSlice';
import { toast } from 'react-toastify';

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const productFixture: Product = {
  _id: 'p1',
  name: 'Product Test',
  description: 'Test description',
  price: 100,
  image: [],
  category: 'Men',
  subCategory: 'Topwear',
  sizes: [{ size: 'M', quantity: 10 }],
  sold: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const buildState = (overrides: Partial<ProductState> = {}): ProductState => ({
  products: [],
  totalPages: 0,
  product: null,
  createProductLoading: false,
  createProductError: null,
  getAllProductsLoading: false,
  getAllProductsError: null,
  getProductLoading: false,
  getProductError: null,
  updateProductLoading: false,
  updateProductError: null,
  deleteProductLoading: false,
  deleteProductError: null,
  ...overrides,
});

describe('productSlice', () => {
  it('tracks createProduct lifecycle', () => {
    const pending = productReducer(buildState(), { type: createProduct.pending.type });
    expect(pending.createProductLoading).toBe(true);

    const fulfilled = productReducer(pending, {
      type: createProduct.fulfilled.type,
      payload: { success: true, message: 'OK', product: productFixture } as const,
    });
    expect(fulfilled.createProductLoading).toBe(false);
    expect(fulfilled.createProductError).toBe(null);
    expect(fulfilled.products).toHaveLength(1);
    expect(fulfilled.products[0].name).toBe('Product Test');

    const rejected = productReducer(fulfilled, {
      type: createProduct.rejected.type,
      payload: 'Product creation failed',
    });
    expect(rejected.createProductLoading).toBe(false);
    expect(rejected.createProductError).toBe('Product creation failed');
  });

  it('tracks getAllProducts lifecycle', () => {
    const pending = productReducer(buildState(), { type: getAllProducts.pending.type });
    expect(pending.getAllProductsLoading).toBe(true);

    const fulfilled = productReducer(pending, {
      type: getAllProducts.fulfilled.type,
      payload: {
        success: true,
        products: [productFixture],
        pagination: { currentPage: 1, totalPages: 1, totalProducts: 1, limit: 40 },
      } as const,
    });
    expect(fulfilled.getAllProductsLoading).toBe(false);
    expect(fulfilled.getAllProductsError).toBe(null);
    expect(fulfilled.products).toHaveLength(1);
    expect(fulfilled.totalPages).toBe(1);

    const rejected = productReducer(fulfilled, {
      type: getAllProducts.rejected.type,
      payload: 'Product retrieval failed',
    });
    expect(rejected.getAllProductsLoading).toBe(false);
    expect(rejected.getAllProductsError).toBe('Product retrieval failed');
  });

  it('tracks getProduct lifecycle', () => {
    const pending = productReducer(buildState(), { type: getProduct.pending.type });
    expect(pending.getProductLoading).toBe(true);

    const fulfilled = productReducer(pending, {
      type: getProduct.fulfilled.type,
      payload: { success: true, message: 'OK', product: productFixture } as const,
    });
    expect(fulfilled.getProductLoading).toBe(false);
    expect(fulfilled.getProductError).toBe(null);
    expect(fulfilled.product).toEqual(productFixture);

    const rejected = productReducer(fulfilled, {
      type: getProduct.rejected.type,
      payload: 'Product retrieval failed',
    });
    expect(rejected.getProductLoading).toBe(false);
    expect(rejected.getProductError).toBe('Product retrieval failed');
  });

  it('tracks deleteProduct lifecycle', () => {
    const seeded = productReducer(buildState(), {
      type: createProduct.fulfilled.type,
      payload: { success: true, message: 'OK', product: productFixture } as const,
    });
    expect(seeded.products).toHaveLength(1);

    const pending = productReducer(seeded, { type: deleteProduct.pending.type });
    expect(pending.deleteProductLoading).toBe(true);

    const fulfilled = productReducer(pending, {
      type: deleteProduct.fulfilled.type,
      payload: { success: true, message: 'OK', product: productFixture } as const,
    });
    expect(fulfilled.deleteProductLoading).toBe(false);
    expect(fulfilled.products).toHaveLength(0);

    const rejected = productReducer(fulfilled, {
      type: deleteProduct.rejected.type,
      payload: 'Product deletion failed',
    });
    expect(rejected.deleteProductLoading).toBe(false);
    expect(rejected.deleteProductError).toBe('Product deletion failed');
  });
});

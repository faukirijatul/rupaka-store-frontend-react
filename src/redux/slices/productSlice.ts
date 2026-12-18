import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

import { getErrorMessage } from "../../lib/apiError";
import type { Product, ProductPayload, ProductQuery, ProductResponse, ProductsResponse } from "../../types";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1/products`,
  withCredentials: true,
});

export interface ProductState {
  products: Product[];
  totalPages: number;
  product: Product | null;
  createProductLoading: boolean;
  createProductError: string | null;
  getAllProductsLoading: boolean;
  getAllProductsError: string | null;
  getProductLoading: boolean;
  getProductError: string | null;
  updateProductLoading: boolean;
  updateProductError: string | null;
  deleteProductLoading: boolean;
  deleteProductError: string | null;
}

const initialState: ProductState = {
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
};

export const createProduct = createAsyncThunk<ProductResponse, ProductPayload, { rejectValue: string }>(
  "products/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const formData = new FormData();

      formData.append("name", productData.name);
      formData.append("description", productData.description);
      formData.append("price", String(productData.price));
      formData.append("category", productData.category);
      formData.append("subCategory", productData.subCategory);

      formData.append("sizes", JSON.stringify(productData.sizes));

      productData.images.forEach((image) => {
        formData.append("images", image);
      });

      const response = await api.post<ProductResponse>("/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Product creation failed"));
    }
  }
);

export const getAllProducts = createAsyncThunk<ProductsResponse, ProductQuery | void, { rejectValue: string }>(
  "products/getAllProducts",
  async (params, { rejectWithValue }) => {
    const {
      search = "",
      category = "",
      subCategory = "",
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 40,
    } = params ?? {};

    try {
      const response = await api.get<ProductsResponse>("/", {
        params: {
          search,
          category,
          subCategory,
          sortBy,
          sortOrder,
          page,
          limit,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Product retrieval failed"));
    }
  }
);

export const getProduct = createAsyncThunk<ProductResponse, string, { rejectValue: string }>(
  "products/getProduct",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.get<ProductResponse>(`/${productId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Product retrieval failed"));
    }
  }
);

// delete
export const deleteProduct = createAsyncThunk<ProductResponse, string, { rejectValue: string }>(
  "products/deleteProduct",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete<ProductResponse>(`/${productId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Product deletion failed"));
    }
  }
);

export const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createProduct.pending, (state) => {
        state.createProductLoading = true;
        state.createProductError = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.createProductLoading = false;
        state.createProductError = null;
        state.products.push(action.payload.product);
        toast.success("Product created successfully");
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.createProductLoading = false;
        state.createProductError = action.payload ?? "Product creation failed";
        toast.error(state.createProductError);
      })
      .addCase(getAllProducts.pending, (state) => {
        state.getAllProductsLoading = true;
        state.getAllProductsError = null;
      })
      .addCase(getAllProducts.fulfilled, (state, action) => {
        state.getAllProductsLoading = false;
        state.getAllProductsError = null;
        state.products = Array.isArray(action.payload?.products) ? action.payload.products : [];
        state.totalPages = action.payload?.pages ?? 0;
      })
      .addCase(getAllProducts.rejected, (state, action) => {
        state.getAllProductsLoading = false;
        state.getAllProductsError = action.payload ?? "Product retrieval failed";
        toast.error(state.getAllProductsError);
      })
      .addCase(getProduct.pending, (state) => {
        state.getProductLoading = true;
        state.getProductError = null;
      })
      .addCase(getProduct.fulfilled, (state, action) => {
        state.getProductLoading = false;
        state.getProductError = null;
        state.product = action.payload.product;
      })
      .addCase(getProduct.rejected, (state, action) => {
        state.getProductLoading = false;
        state.getProductError = action.payload ?? "Product retrieval failed";
        toast.error(state.getProductError);
      })
      .addCase(deleteProduct.pending, (state) => {
        state.deleteProductLoading = true;
        state.deleteProductError = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.deleteProductLoading = false;
        state.deleteProductError = null;
        state.products = state.products.filter((product) => product._id !== action.payload.product._id);
        toast.success("Product deleted successfully");
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.deleteProductLoading = false;
        state.deleteProductError = action.payload ?? "Product deletion failed";
        toast.error(state.deleteProductError);
      });
  },
});

export default productSlice.reducer;

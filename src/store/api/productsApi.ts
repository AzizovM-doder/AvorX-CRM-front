import { apiSlice } from './apiSlice';

export interface Product {
  id: string;
  name: string;
  barcode: string;
  costPrice: number;
  minPrice: number;
  maxPrice: number;
  quantity: number;
  minStock?: number;
  description?: string;
  imageUrl?: string;
  storeId: string;
}

export const productsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], { storeId?: string; search?: string; minPrice?: number; maxPrice?: number; inStock?: string } | void>({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg) {
          if (arg.storeId) params.append('storeId', arg.storeId);
          if (arg.search) params.append('search', arg.search);
          if (arg.minPrice) params.append('minPrice', arg.minPrice.toString());
          if (arg.maxPrice) params.append('maxPrice', arg.maxPrice.toString());
          if (arg.inStock) params.append('inStock', arg.inStock);
        }
        const queryString = params.toString();
        return queryString ? `/products?${queryString}` : '/products';
      },
      providesTags: ['Product'],
    }),
    getProductById: builder.query<Product & { supplier?: any; store?: any }, string>({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),
    createProduct: builder.mutation<Product, Partial<Product>>({
      query: (body) => ({
        url: '/products',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation<Product, { id: string; body: Partial<Product> }>({
      query: ({ id, body }) => ({
        url: `/products/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),
    globalSearchProducts: builder.query<(Product & { store: { name: string } })[], string>({
      query: (q) => ({
        url: '/products/global/search',
        params: { q },
      }),
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGlobalSearchProductsQuery,
} = productsApi;

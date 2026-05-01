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
  storeId: string;
}

export const productsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], { storeId?: string } | void>({
      query: (arg) => {
        const storeId = arg ? arg.storeId : undefined;
        return storeId ? `/products?storeId=${storeId}` : '/products';
      },
      providesTags: ['Product'],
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
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGlobalSearchProductsQuery,
} = productsApi;

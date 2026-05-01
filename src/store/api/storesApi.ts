import { apiSlice } from './apiSlice';

export interface ManagedStore {
  id: string;
  name: string;
  _count?: {
    sellers: number;
  };
}

export const storesApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getStores: builder.query<ManagedStore[], void>({
      query: () => '/stores',
      providesTags: ['Store' as any],
    }),
    renameStore: builder.mutation<ManagedStore, { id: string; name: string }>({
      query: ({ id, ...body }) => ({
        url: `/stores/${id}/rename`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Store' as any],
    }),
    createStore: builder.mutation<ManagedStore, { name: string }>({
      query: (body) => ({
        url: '/stores',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Store' as any],
    }),
    deleteStore: builder.mutation<{ success: boolean }, string>({

      query: (id) => ({
        url: `/stores/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Store' as any],
    }),
  }),
});

export const {
  useGetStoresQuery,
  useRenameStoreMutation,
  useCreateStoreMutation,
  useDeleteStoreMutation,
} = storesApi;

import { apiSlice } from './apiSlice';

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  totalDebt: number;
}

export const customersApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getCustomers: builder.query<Customer[], { storeId?: string, q?: string } | void>({
      query: (arg) => {
        const storeId = arg ? (arg as any).storeId : undefined;
        const q = arg ? (arg as any).q : undefined;
        let url = '/customers';
        const params = new URLSearchParams();
        if (storeId) params.append('storeId', storeId);
        if (q) params.append('q', q);
        const queryString = params.toString();
        return queryString ? `${url}?${queryString}` : url;
      },
      providesTags: ['Customer' as any],
    }),
    createCustomer: builder.mutation<Customer, Partial<Customer> & { storeId: string }>({
      query: (body) => ({
        url: '/customers',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Customer' as any],
    }),
    updateCustomer: builder.mutation<Customer, Partial<Customer> & { id: string }>({
      query: ({ id, ...body }) => ({
        url: `/customers/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Customer' as any],
    }),
    deleteCustomer: builder.mutation<void, string>({
      query: (id) => ({
        url: `/customers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Customer' as any],
    }),
  }),
});

export const { 
  useGetCustomersQuery, 
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation
} = customersApi;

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
    getCustomers: builder.query<Customer[], { storeId?: string } | void>({
      query: (arg) => {
        const storeId = arg ? arg.storeId : undefined;
        return storeId ? `/customers?storeId=${storeId}` : '/customers';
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

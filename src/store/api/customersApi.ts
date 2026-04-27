import { apiSlice } from './apiSlice';

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  totalDebt: number;
}

export const customersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query<Customer[], void>({
      query: () => '/customers',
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
  }),
});

export const { useGetCustomersQuery, useCreateCustomerMutation } = customersApi;

import { apiSlice } from './apiSlice';

export interface TransactionItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface CreateTransactionDto {
  idempotencyKey: string;
  storeId?: string;
  sellerId: string;
  customerId?: string;
  type: 'SALE' | 'RETURN' | 'DEBT_PAYMENT';
  paymentMethod: 'CASH' | 'CARD' | 'DEBT';
  originalPaymentMethod?: 'CASH' | 'CARD' | 'DEBT';
  amount?: number;
  note: string;
  promoCode?: string;
  items?: TransactionItem[];
}

export const transactionsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getTransactions: builder.query<any[], void>({
      query: () => '/transactions',
      providesTags: ['Transaction'],
    }),
    getTransactionsFiltered: builder.query<any[], { sellerId?: string, storeId?: string } | void>({
      query: (params) => {
        const queryParams: Record<string, string> = {};
        if (params?.sellerId) queryParams.sellerId = params.sellerId;
        if (params?.storeId) queryParams.storeId = params.storeId;
        
        return {
          url: '/transactions',
          params: queryParams,
        };
      },
      providesTags: ['Transaction'],
    }),
    createTransaction: builder.mutation<any, CreateTransactionDto>({
      query: (body) => ({
        url: '/transactions',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Transaction', 'Product', 'Customer'],
    }),
  }),
});

export const {
  useGetTransactionsQuery,
  useGetTransactionsFilteredQuery,
  useCreateTransactionMutation,
} = transactionsApi;

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../index';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: '/api/v1',
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = state.auth.token;
      const storeId = state.auth.user?.storeId;

      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      
      if (storeId) {
        headers.set('x-tenant-id', storeId);
      }
      
      return headers;
    },
  }),
  tagTypes: ['Product', 'Transaction', 'Customer', 'Promo', 'Subscription', 'AuditLog', 'User', 'Procurement', 'Inventory', 'Defective', 'Store'],
  endpoints: () => ({}),
});

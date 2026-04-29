import { apiSlice } from './apiSlice';

export interface Supplier {
  id: string;
  storeId: string;
  name: string;
  phone?: string;
  totalDebt: number;
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  quantity: number;
  costPrice: number;
  product?: any;
}

export interface PurchaseOrder {
  id: string;
  idempotencyKey: string;
  storeId: string;
  supplierId: string;
  status: 'DRAFT' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  supplier?: Supplier;
  items: PurchaseOrderItem[];
}

export const procurementApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getSuppliers: builder.query<Supplier[], string>({
      query: (storeId) => `/suppliers?storeId=${storeId}`,
      providesTags: ['Procurement'],
    }),
    createSupplier: builder.mutation<Supplier, Partial<Supplier>>({
      query: (body) => ({
        url: `/suppliers?storeId=${body.storeId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Procurement'],
    }),
    updateSupplier: builder.mutation<Supplier, Partial<Supplier> & { id: string; storeId: string }>({
      query: (body) => ({
        url: `/suppliers/${body.id}?storeId=${body.storeId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Procurement'],
    }),
    deleteSupplier: builder.mutation<void, { id: string; storeId: string }>({
      query: (body) => ({
        url: `/suppliers/${body.id}?storeId=${body.storeId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Procurement'],
    }),
    getPurchaseOrders: builder.query<PurchaseOrder[], string>({
      query: (storeId) => `/purchase-orders?storeId=${storeId}`,
      providesTags: ['Procurement'],
    }),
    createPurchaseOrder: builder.mutation<PurchaseOrder, any>({
      query: (body) => ({
        url: `/purchase-orders?storeId=${body.storeId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Procurement'],
    }),
    updatePurchaseOrder: builder.mutation<PurchaseOrder, any>({
      query: (body) => ({
        url: `/purchase-orders/${body.id}?storeId=${body.storeId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Procurement'],
    }),
    deletePurchaseOrder: builder.mutation<void, { id: string; storeId: string }>({
      query: (body) => ({
        url: `/purchase-orders/${body.id}?storeId=${body.storeId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Procurement'],
    }),
    updatePOStatus: builder.mutation<PurchaseOrder, { id: string; storeId: string; status: string }>({
      query: (body) => ({
        url: `/purchase-orders/${body.id}/status?storeId=${body.storeId}`,
        method: 'PUT',
        body: { status: body.status },
      }),
      invalidatesTags: ['Procurement', 'Inventory'],
    }),
    generateAISuggestions: builder.mutation<PurchaseOrder[], string>({
      query: (storeId) => ({
        url: `/purchase-orders/ai-suggest?storeId=${storeId}`,
        method: 'POST',
      }),
      invalidatesTags: ['Procurement'],
    }),
  }),
});

export const {
  useGetSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
  useGetPurchaseOrdersQuery,
  useCreatePurchaseOrderMutation,
  useUpdatePurchaseOrderMutation,
  useDeletePurchaseOrderMutation,
  useUpdatePOStatusMutation,
  useGenerateAISuggestionsMutation,
} = procurementApi;

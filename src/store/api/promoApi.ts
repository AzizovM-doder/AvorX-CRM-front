import { apiSlice } from './apiSlice';

export enum PromoType {
  PERCENT = 'PERCENT',
  DAYS = 'DAYS'
}

export interface PromoCode {
  id: string;
  storeId: string;
  code: string;
  isActive: boolean;
  expiresAt: string;
  maxUses: number | null;
  type: PromoType;
  usageCount: number;
  value: number;
}

export const promoApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAllPromos: builder.query<PromoCode[], void>({
      query: () => '/promo',
      providesTags: ['Promo'],
    }),
    createPromo: builder.mutation<PromoCode, Partial<PromoCode>>({
      query: (body) => ({
        url: '/promo',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Promo'],
    }),
    togglePromo: builder.mutation<PromoCode, string>({
      query: (id) => ({
        url: `/promo/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Promo'],
    }),
    updatePromo: builder.mutation<PromoCode, { id: string; data: Partial<PromoCode> }>({
      query: ({ id, data }) => ({
        url: `/promo/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Promo'],
    }),
    deletePromo: builder.mutation<void, string>({
      query: (id) => ({
        url: `/promo/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Promo'],
    }),
    validatePromo: builder.mutation<PromoCode, string>({
      query: (code) => ({
        url: '/promo/validate',
        method: 'POST',
        body: { code },
      }),
    }),
  }),
});

export const {
  useGetAllPromosQuery,
  useCreatePromoMutation,
  useUpdatePromoMutation,
  useDeletePromoMutation,
  useTogglePromoMutation,
  useValidatePromoMutation,
} = promoApi;

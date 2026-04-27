import { apiSlice } from './apiSlice';

export enum PromoType {
  PERCENT = 'PERCENT',
  DAYS = 'DAYS',
}

export interface PromoCode {
  id: string;
  code: string;
  type: PromoType;
  value: number;
  isActive: boolean;
  expiresAt: string;
  usageCount: number;
  maxUses: number | null;
}

export const promoApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    validatePromo: builder.query<PromoCode, string>({
      query: (code) => `/promo/validate?code=${code}`,
    }),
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
  }),
});

export const {
  useValidatePromoQuery,
  useLazyValidatePromoQuery,
  useGetAllPromosQuery,
  useCreatePromoMutation,
  useTogglePromoMutation,
} = promoApi;

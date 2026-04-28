import { apiSlice } from './apiSlice';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  description: string;
  features: string[];
  color: string;
  isPopular: boolean;
  tier: 'FREE' | 'LITE' | 'LITE_PLUS' | 'PRO' | 'MAX';
}

export const subscriptionsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getPlans: builder.query<SubscriptionPlan[], void>({
      query: () => '/subscriptions/plans',
      providesTags: ['Subscription'],
    }),
    createPlan: builder.mutation<SubscriptionPlan, Partial<SubscriptionPlan>>({
      query: (body) => ({
        url: '/subscriptions/plans',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
    updatePlan: builder.mutation<SubscriptionPlan, { id: string; data: Partial<SubscriptionPlan> }>({
      query: ({ id, data }) => ({
        url: `/subscriptions/plans/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Subscription'],
    }),
    deletePlan: builder.mutation<void, string>({
      query: (id) => ({
        url: `/subscriptions/plans/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Subscription'],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} = subscriptionsApi;

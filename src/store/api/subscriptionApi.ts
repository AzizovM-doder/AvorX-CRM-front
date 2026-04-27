import { apiSlice } from './apiSlice';

export enum SubscriptionTier {
  FREE = 'FREE',
  LITE = 'LITE',
  LITE_PLUS = 'LITE_PLUS',
  PRO = 'PRO',
  MAX = 'MAX',
}

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface FeatureAccess {
  id: string;
  userId: string;
  feature: string;
  enabled: boolean;
}

export const subscriptionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentSubscription: builder.query<{ subscription: Subscription | null; features: FeatureAccess[] }, void>({
      query: () => '/subscriptions/current',
      providesTags: ['Subscription'],
    }),
    activateMockSubscription: builder.mutation<Subscription, { tier: SubscriptionTier; days: number }>({
      query: (body) => ({
        url: '/subscriptions/activate-mock',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
  }),
});

export const {
  useGetCurrentSubscriptionQuery,
  useActivateMockSubscriptionMutation,
} = subscriptionApi;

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

export interface LimitStatus {
  current: number;
  limit: number;
}

export interface LimitsResponse {
  products: LimitStatus;
  users: LimitStatus;
  tier: SubscriptionTier;
}

export const subscriptionApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getCurrentSubscription: builder.query<{ subscription: Subscription | null; features: FeatureAccess[] }, void>({
      query: () => '/subscriptions/current',
      providesTags: ['Subscription'],
    }),
    getLimitsStatus: builder.query<LimitsResponse, void>({
      query: () => '/subscriptions/my-limits',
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
    createSubscriptionRequest: builder.mutation<any, void>({
      query: () => ({
        url: '/subscriptions/requests',
        method: 'POST',
      }),
      invalidatesTags: ['Subscription'],
    }),
    getMySubscriptionRequests: builder.query<any[], void>({
      query: () => '/subscriptions/requests/my',
      providesTags: ['Subscription'],
    }),
  }),
});

export const {
  useGetCurrentSubscriptionQuery,
  useGetLimitsStatusQuery,
  useActivateMockSubscriptionMutation,
  useCreateSubscriptionRequestMutation,
  useGetMySubscriptionRequestsQuery,
} = subscriptionApi;

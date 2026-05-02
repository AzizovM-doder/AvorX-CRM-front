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

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  description: string | null;
  features: string[];
  color: string;
  isPopular: boolean;
  tier: SubscriptionTier;
}

export interface SubscriptionRequestWithDetails {
  id: string;
  requestedTier: SubscriptionTier | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  rejectionReason: string | null;
  createdAt: string;
  store?: { name: string } | null;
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
    getPlans: builder.query<SubscriptionPlan[], void>({
      query: () => '/subscriptions/plans',
      providesTags: ['Subscription'],
    }),
    createSubscriptionRequest: builder.mutation<any, { requestedTier: SubscriptionTier }>({
      query: (body) => ({
        url: '/subscriptions/requests',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
    cancelRequest: builder.mutation<void, string>({
      query: (id) => ({
        url: `/subscriptions/requests/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Subscription'],
    }),
    getMySubscriptionRequests: builder.query<SubscriptionRequestWithDetails[], void>({
      query: () => '/subscriptions/requests/my',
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
  useGetCurrentSubscriptionQuery,
  useGetLimitsStatusQuery,
  useActivateMockSubscriptionMutation,
  useGetPlansQuery,
  useCreateSubscriptionRequestMutation,
  useCancelRequestMutation,
  useGetMySubscriptionRequestsQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} = subscriptionApi;

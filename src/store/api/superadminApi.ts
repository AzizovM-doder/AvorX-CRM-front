import { apiSlice } from './apiSlice';

export const superadminApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getPlatformStats: builder.query<any, void>({
      query: () => '/superadmin/stats',
    }),
    adminGetStores: builder.query<{ items: any[]; total: number }, { skip?: number; take?: number }>({
      query: (params) => ({
        url: '/superadmin/stores',
        params,
      }),
      providesTags: ['User'], // Re-using User tag or we can add 'Store'
    }),
    adminCreateStore: builder.mutation<any, { name: string; managerPhone: string }>({
      query: (body) => ({
        url: '/superadmin/stores',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    updateStore: builder.mutation<any, { id: string; name?: string; isActive?: boolean }>({
      query: ({ id, ...body }) => ({
        url: `/superadmin/stores/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    getRevenueAnalytics: builder.query<{ date: string; revenue: number }[], void>({
      query: () => '/superadmin/analytics/revenue',
    }),
    getTopStores: builder.query<{ storeId: string; name: string; revenue: number; transactions: number }[], void>({
      query: () => '/superadmin/analytics/top-stores',
    }),
    getSubscriptionRequests: builder.query<any[], void>({
      query: () => '/superadmin/subscription-requests',
      providesTags: ['Subscription'],
    }),
    approveSubscriptionRequest: builder.mutation<any, string>({
      query: (id) => ({
        url: `/superadmin/subscription-requests/${id}/approve`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Subscription'],
    }),
    rejectSubscriptionRequest: builder.mutation<any, { id: string; rejectionReason?: string }>({
      query: ({ id, rejectionReason }) => ({
        url: `/superadmin/subscription-requests/${id}/reject`,
        method: 'PATCH',
        body: { rejectionReason },
      }),
      invalidatesTags: ['Subscription'],
    }),
    getAuditLogs: builder.query<
      { items: any[]; meta: { total: number; page: number; limit: number; totalPages: number } },
      {
        page?: number;
        limit?: number;
        storeId?: string;
        userId?: string;
        entity?: string;
        action?: string;
        startDate?: string;
        endDate?: string;
      }
    >({
      query: (params) => ({
        url: '/superadmin/audit-logs',
        params,
      }),
    }),
    getAllSubscriptions: builder.query<any[], void>({
      query: () => '/superadmin/subscriptions',
      providesTags: ['Subscription'],
    }),
    changeSubscriptionTier: builder.mutation<any, { id: string; tier: string; durationDays?: number }>({
      query: ({ id, ...body }) => ({
        url: `/superadmin/subscriptions/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Subscription'],
    }),
    getPlatformSettings: builder.query<any, void>({
      query: () => '/superadmin/settings',
    }),
    getAllRolePermissions: builder.query<any[], void>({
      query: () => '/permissions/superadmin',
      providesTags: ['User'],
    }),
    updateRolePermissions: builder.mutation<any, { role: string; pages: string[] }>({
      query: (data) => ({
        url: `/permissions/superadmin/${data.role}`,
        method: 'PATCH',
        body: { pages: data.pages },
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetPlatformStatsQuery,
  useAdminGetStoresQuery,
  useAdminCreateStoreMutation,
  useUpdateStoreMutation,
  useGetRevenueAnalyticsQuery,
  useGetTopStoresQuery,
  useGetSubscriptionRequestsQuery,
  useApproveSubscriptionRequestMutation,
  useRejectSubscriptionRequestMutation,
  useGetAuditLogsQuery,
  useGetAllSubscriptionsQuery,
  useChangeSubscriptionTierMutation,
  useGetPlatformSettingsQuery,
  useGetAllRolePermissionsQuery,
  useUpdateRolePermissionsMutation,
} = superadminApi;

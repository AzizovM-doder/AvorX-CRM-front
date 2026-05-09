import { apiSlice } from './apiSlice';

export interface AnalyticsSummary {
  totalRevenue: number;
  cleanEarned: number;
  spent: number;
  givenDebt: number;
  transactionCount: number;
  avgOrderValue: number;
  paymentMethods: { method: string; amount: number }[];
}

export interface SalesTrend {
  date: string;
  revenue: number;
}

export interface TopProduct {
  productId: string;
  name: string;
  quantity: number;
}

export interface SellerPerformance {
  sellerId: string;
  name: string;
  revenue: number;
  transactions: number;
}

export interface DashboardStats {
  revenueToday: number;
  transactionsToday: number;
  lowStockCount: number;
  cashBalance: number;
  newCustomersToday: number;
}

export const analyticsApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAnalyticsSummary: builder.query<AnalyticsSummary, { startDate?: string; endDate?: string; storeId?: string }>({
      query: (params) => ({
        url: '/analytics/summary',
        params,
      }),
    }),
    getAnalyticsTrends: builder.query<SalesTrend[], { period?: string; limit?: number; storeId?: string }>({
      query: (params) => ({
        url: '/analytics/trends',
        params,
      }),
    }),
    getTopProducts: builder.query<TopProduct[], { limit?: number; storeId?: string }>({
      query: (params) => ({
        url: '/analytics/top-products',
        params,
      }),
    }),
    getSellerPerformance: builder.query<SellerPerformance[], { storeId?: string }>({
      query: (params) => ({
        url: '/analytics/seller-performance',
        params,
      }),
    }),
    getAIForecast: builder.query<{ predictedTotal: number; confidence: number; slope: number }, { productId: string; storeId: string; days?: number }>({
      query: ({ productId, ...params }) => ({
        url: `/ai-analytics/forecast/${productId}`,
        params,
      }),
    }),
    getAIInventoryHealth: builder.query<{ productId: string; name: string; currentStock: number; dailyVelocity: number; daysRemaining: number; status: string }[], { storeId: string }>({
      query: (params) => ({
        url: '/ai-analytics/inventory-health',
        params,
      }),
    }),
    getAISummary: builder.query<{ summary: string; generatedAt: string }, { storeId: string }>({
      query: (params) => ({
        url: '/ai-analytics/summary',
        params,
      }),
    }),
    generateDescription: builder.mutation<{ description: string }, { name: string }>({
      query: (body) => ({
        url: '/ai-analytics/generate-description',
        method: 'POST',
        body,
      }),
    }),
    aiChat: builder.mutation<{ message: string; generatedAt: string }, { storeId: string; message: string }>({
      query: (body) => ({
        url: '/ai-analytics/chat',
        method: 'POST',
        body,
      }),
    }),
    getSystemOverview: builder.query<{
      totalUsers: number;
      totalRevenue: number;
      totalTransactions: number;
      topStores: { id: string; name: string; transactions: number; revenue: number; products: number }[];
      topUsers: { name: string; role: string; transactions: number }[];
    }, void>({
      query: () => '/ai-analytics/system-overview',
    }),
    systemChat: builder.mutation<{ message: string; generatedAt: string }, { message: string }>({
      query: (body) => ({
        url: '/ai-analytics/system-chat',
        method: 'POST',
        body,
      }),
    }),
    semanticSearch: builder.mutation<any[], { storeId: string; query: string }>({
      query: (body) => ({
        url: '/ai-analytics/semantic-search',
        method: 'POST',
        body,
      }),
    }),
    getManagedStoresSummary: builder.query<{
      id: string;
      name: string;
      revenueToday: number;
      transactionsToday: number;
      sellerCount: number;
      lowStockCount: number;
    }[], void>({
      query: () => '/analytics/managed-stores',
    }),
    getDashboardStats: builder.query<DashboardStats, { storeId: string }>({
      query: (params) => ({
        url: '/analytics/dashboard-stats',
        params,
      }),
    }),
  }),
});

export const {
  useGetAnalyticsSummaryQuery,
  useGetAnalyticsTrendsQuery,
  useGetTopProductsQuery,
  useGetSellerPerformanceQuery,
  useGetAIForecastQuery,
  useGetAIInventoryHealthQuery,
  useGetAISummaryQuery,
  useAiChatMutation,
  useGenerateDescriptionMutation,
  useGetSystemOverviewQuery,
  useSystemChatMutation,
  useGetManagedStoresSummaryQuery,
  useGetDashboardStatsQuery,
  useSemanticSearchMutation,
} = analyticsApi;

import { apiSlice } from './apiSlice';

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  before: any;
  after: any;
  createdAt: string;
  user: {
    name: string;
    phone: string;
  };
}

export interface AuditResponse {
  items: AuditLog[];
  total: number;
}

export const auditApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditResponse, { limit?: number; offset?: number; storeId?: string }>({
      query: (params) => ({
        url: '/audit',
        params,
      }),
      providesTags: ['AuditLog' as any],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditApi;

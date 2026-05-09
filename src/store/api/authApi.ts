import { apiSlice } from './apiSlice';

export const authApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    login: builder.mutation<{ access_token: string; user: any }, { phone: string; pass: string }>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<{ access_token: string; user: any }, { phone: string; pass: string; name: string }>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    generateTelegramToken: builder.mutation<{ token: string }, void>({
      query: () => ({
        url: '/auth/telegram-token',
        method: 'GET',
      }),
    }),
    getProfile: builder.query<any, void>({
      query: () => ({
        url: '/auth/profile',
        method: 'GET',
      }),
      providesTags: ['User'],
    }),
  }),
});

export const { 
  useLoginMutation, 
  useRegisterMutation, 
  useGenerateTelegramTokenMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery
} = authApi;

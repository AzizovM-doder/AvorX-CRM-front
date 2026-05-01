import { apiSlice } from './apiSlice';

export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  role: string;
  storeId?: string;
  telegramChatId?: string | null;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  password?: string;
}

export interface UserPermissions {
  pages: string[];
}

export const usersApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMe: builder.query<UserProfile, void>({
      query: () => '/users/me',
      providesTags: ['User'],
    }),
    getMyPermissions: builder.query<UserPermissions, void>({
      query: () => '/users/me/permissions',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation<UserProfile, UpdateProfileRequest>({
      query: (body) => ({
        url: '/users/me',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    getStaff: builder.query<UserProfile[], void>({
      query: () => '/users/staff',
      providesTags: ['User'],
    }),
    createStaff: builder.mutation<UserProfile, any>({
      query: (body) => ({
        url: '/users/staff',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    removeStaff: builder.mutation<void, string>({
      query: (id) => ({
        url: `/users/staff/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
    getTelegramLink: builder.query<{ token: string; botUrl: string }, void>({
      query: () => '/users/telegram-link',
    }),
    getManagedSellers: builder.query<(UserProfile & { store: { name: string } })[], void>({
      query: () => '/users/managed-sellers',
      providesTags: ['User'],
    }),
    moveSeller: builder.mutation<void, { sellerId: string; storeId: string }>({
      query: ({ sellerId, ...body }) => ({
        url: `/users/sellers/${sellerId}/move`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const { 
  useGetMeQuery, 
  useUpdateProfileMutation,
  useGetStaffQuery,
  useCreateStaffMutation,
  useRemoveStaffMutation,
  useGetMyPermissionsQuery,
  useGetTelegramLinkQuery,
  useGetManagedSellersQuery,
  useMoveSellerMutation,
} = usersApi;

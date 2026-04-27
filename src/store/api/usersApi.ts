import { apiSlice } from './apiSlice';

export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  role: string;
  storeId?: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  password?: string;
}

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<UserProfile, void>({
      query: () => '/users/me',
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
  }),
});

export const { 
  useGetMeQuery, 
  useUpdateProfileMutation,
  useGetStaffQuery,
  useCreateStaffMutation,
  useRemoveStaffMutation
} = usersApi;

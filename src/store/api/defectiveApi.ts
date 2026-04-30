import { apiSlice } from './apiSlice';

export interface DefectiveProduct {
  id: string;
  productId: string;
  storeId: string;
  quantity: number;
  reason: string;
  reportedBy: string;
  createdAt: string;
  product?: { id: string; name: string; barcode: string };
  reporter?: { id: string; name: string; role: string };
}

export interface CreateDefectiveDto {
  productId: string;
  quantity: number;
  reason: string;
}

export const defectiveApi = apiSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getDefectives: builder.query<DefectiveProduct[], void>({
      query: () => '/defective',
      providesTags: ['Defective'],
    }),
    createDefective: builder.mutation<any, CreateDefectiveDto>({
      query: (body) => ({
        url: '/defective',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Defective', 'Product'],
    }),
  }),
});

export const { useGetDefectivesQuery, useCreateDefectiveMutation } = defectiveApi;

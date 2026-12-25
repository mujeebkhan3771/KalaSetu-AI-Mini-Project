import type {
  AdminArtisansQueryParams,
  AdminArtisansResponse,
  AdminOverview,
} from '@/types/commerce';
import { baseApi } from './baseApi';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOverview: builder.query<AdminOverview, void>({
      query: () => '/admin/overview',
      providesTags: ['AdminStats'],
    }),
    getAdminArtisans: builder.query<AdminArtisansResponse, AdminArtisansQueryParams | void>({
      query: (params) => ({
        url: '/admin/artisans',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.artisans.map(({ id }) => ({ type: 'AdminArtisans' as const, id })),
              { type: 'AdminArtisans', id: 'LIST' },
            ]
          : [{ type: 'AdminArtisans', id: 'LIST' }],
    }),
    verifyAccount: builder.mutation<
      { success: boolean; user: { id: string; name: string; role: string; isVerified: boolean } },
      { id: string; isVerified: boolean }
    >({
      query: ({ id, isVerified }) => ({
        url: `/admin/artisans/${id}/verify`,
        method: 'PATCH',
        body: { isVerified },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'AdminArtisans', id },
        { type: 'AdminArtisans', id: 'LIST' },
        'AdminStats',
        { type: 'Product', id: 'IMPACT' },
        { type: 'SuperadminUsers', id: 'LIST' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAdminOverviewQuery,
  useGetAdminArtisansQuery,
  useVerifyAccountMutation,
} = adminApi;

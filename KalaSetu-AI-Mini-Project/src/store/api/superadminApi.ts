import type { AuthUser, CraftBenchmark, SuperadminCreatableRole, UserRole } from '@/types/auth';
import { baseApi } from './baseApi';

export interface SuperadminUsersQuery {
  search?: string;
  role?: 'ALL' | UserRole;
  status?: 'ALL' | 'ACTIVE' | 'SUSPENDED';
  verified?: 'ALL' | 'VERIFIED' | 'UNVERIFIED';
  page?: number;
  limit?: number;
}

export interface SuperadminUserStats {
  total: number;
  artisans: number;
  buyers: number;
  admins: number;
  superadmins: number;
  unverified: number;
  suspended: number;
}

export interface SuperadminUsersResponse {
  success: boolean;
  users: AuthUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: SuperadminUserStats;
}

export interface CreateUserRequest {
  name: string;
  phone: string;
  email?: string;
  password: string;
  role: SuperadminCreatableRole;
  preferredLanguage?: string;
  state?: string;
  district?: string;
  craftCluster?: string;
  mosjeBeneficiaryId?: string;
  organizationName?: string;
  isVerified?: boolean;
  isActive?: boolean;
  mustChangePassword?: boolean;
  sendWelcomeEmail?: boolean;
}

export interface UpdateUserRequest {
  id: string;
  body: {
    name?: string;
    phone?: string;
    email?: string;
    role?: UserRole;
    preferredLanguage?: string;
    state?: string;
    district?: string;
    craftCluster?: string;
    mosjeBeneficiaryId?: string;
    organizationName?: string;
    isVerified?: boolean;
    isActive?: boolean;
    mustChangePassword?: boolean;
  };
}

export interface ForceResetPasswordRequest {
  id: string;
  newPassword: string;
  mustChangePassword?: boolean;
}

export interface BenchmarkPayload {
  craftCategory: string;
  typicalRegion: string;
  avgRetailMinInr: number;
  avgRetailMaxInr: number;
  avgB2bMinInr: number;
  avgB2bMaxInr: number;
  skilledHourlyRateInr: number;
  marketNotes?: string;
}

export const superadminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSuperadminUsers: builder.query<SuperadminUsersResponse, SuperadminUsersQuery | void>({
      query: (params) => ({
        url: '/superadmin/users',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.users.map(({ id }) => ({ type: 'SuperadminUsers' as const, id })),
              { type: 'SuperadminUsers', id: 'LIST' },
            ]
          : [{ type: 'SuperadminUsers', id: 'LIST' }],
    }),
    getSuperadminUserById: builder.query<{ success: boolean; user: AuthUser }, string>({
      query: (id) => `/superadmin/users/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'SuperadminUsers', id }],
    }),
    createSuperadminUser: builder.mutation<
      { success: boolean; user: AuthUser; welcomeEmailQueued: boolean },
      CreateUserRequest
    >({
      query: (body) => ({
        url: '/superadmin/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'SuperadminUsers', id: 'LIST' }],
    }),
    updateSuperadminUser: builder.mutation<{ success: boolean; user: AuthUser }, UpdateUserRequest>({
      query: ({ id, body }) => ({
        url: `/superadmin/users/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'SuperadminUsers', id },
        { type: 'SuperadminUsers', id: 'LIST' },
        'Auth',
      ],
    }),
    resetSuperadminUserPassword: builder.mutation<
      { success: boolean; message: string; user: AuthUser },
      ForceResetPasswordRequest
    >({
      query: ({ id, newPassword, mustChangePassword }) => ({
        url: `/superadmin/users/${id}/password`,
        method: 'PATCH',
        body: { newPassword, mustChangePassword },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'SuperadminUsers', id },
        { type: 'SuperadminUsers', id: 'LIST' },
      ],
    }),
    deleteSuperadminUser: builder.mutation<
      { success: boolean; message: string; deletedId: string },
      string
    >({
      query: (id) => ({
        url: `/superadmin/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'SuperadminUsers', id },
        { type: 'SuperadminUsers', id: 'LIST' },
      ],
    }),
    getSuperadminBenchmarks: builder.query<
      { success: boolean; benchmarks: CraftBenchmark[] },
      void
    >({
      query: () => '/superadmin/benchmarks',
      providesTags: (result) =>
        result
          ? [
              ...result.benchmarks.map(({ id }) => ({ type: 'Benchmark' as const, id })),
              { type: 'Benchmark', id: 'LIST' },
            ]
          : [{ type: 'Benchmark', id: 'LIST' }],
    }),
    createSuperadminBenchmark: builder.mutation<
      { success: boolean; benchmark: CraftBenchmark },
      BenchmarkPayload
    >({
      query: (body) => ({
        url: '/superadmin/benchmarks',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Benchmark', id: 'LIST' }],
    }),
    updateSuperadminBenchmark: builder.mutation<
      { success: boolean; benchmark: CraftBenchmark },
      { id: string; body: Partial<BenchmarkPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/superadmin/benchmarks/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Benchmark', id },
        { type: 'Benchmark', id: 'LIST' },
      ],
    }),
    deleteSuperadminBenchmark: builder.mutation<
      { success: boolean; message: string; deletedId: string },
      string
    >({
      query: (id) => ({
        url: `/superadmin/benchmarks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Benchmark', id },
        { type: 'Benchmark', id: 'LIST' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSuperadminUsersQuery,
  useGetSuperadminUserByIdQuery,
  useCreateSuperadminUserMutation,
  useUpdateSuperadminUserMutation,
  useResetSuperadminUserPasswordMutation,
  useDeleteSuperadminUserMutation,
  useGetSuperadminBenchmarksQuery,
  useCreateSuperadminBenchmarkMutation,
  useUpdateSuperadminBenchmarkMutation,
  useDeleteSuperadminBenchmarkMutation,
} = superadminApi;

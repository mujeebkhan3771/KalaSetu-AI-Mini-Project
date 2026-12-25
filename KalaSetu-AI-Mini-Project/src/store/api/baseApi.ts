import {
  type BaseQueryFn,
  createApi,
  type FetchArgs,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { clearCredentials, setCredentials } from '@/store/slices/authSlice';
import type { AuthUser } from '@/types/auth';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

interface AuthAwareState {
  auth?: {
    accessToken: string | null;
  };
}

interface RefreshResponse {
  success: boolean;
  user: AuthUser;
  accessToken: string;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    headers.set('Accept', 'application/json');
    const token = (getState() as AuthAwareState).auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const REAUTH_EXCLUDED_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/change-password',
];

function extractUrl(args: string | FetchArgs): string {
  return typeof args === 'string' ? args : args.url;
}

let inFlightRefresh: Promise<boolean> | null = null;

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const requestUrl = extractUrl(args);
  const shouldSkipReauth = REAUTH_EXCLUDED_PATHS.some((path) => requestUrl.startsWith(path));

  if (result.error?.status === 401 && !shouldSkipReauth) {
    if (!inFlightRefresh) {
      inFlightRefresh = (async () => {
        try {
          const refreshResult = await rawBaseQuery(
            { url: '/auth/refresh', method: 'POST' },
            api,
            extraOptions,
          );
          const payload = refreshResult.data as RefreshResponse | undefined;
          if (payload?.accessToken && payload?.user) {
            api.dispatch(
              setCredentials({
                user: payload.user,
                accessToken: payload.accessToken,
              }),
            );
            return true;
          }
          api.dispatch(clearCredentials());
          return false;
        } catch {
          api.dispatch(clearCredentials());
          return false;
        } finally {
          inFlightRefresh = null;
        }
      })();
    }

    const refreshed = await inFlightRefresh;
    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'Product',
    'MyProducts',
    'Rfq',
    'Benchmark',
    'AdminStats',
    'AdminArtisans',
    'SuperadminUsers',
  ],
  endpoints: () => ({}),
});

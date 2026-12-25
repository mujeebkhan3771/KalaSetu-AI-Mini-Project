import type {
  CreateRfqInput,
  IncomingRfqsQueryParams,
  IncomingRfqsResponse,
  OutgoingRfqsQueryParams,
  OutgoingRfqsResponse,
  RespondRfqInput,
  Rfq,
} from '@/types/commerce';
import { baseApi } from './baseApi';

export const rfqApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createRfq: builder.mutation<{ success: boolean; rfq: Rfq }, CreateRfqInput>({
      query: (body) => ({
        url: '/rfqs',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Rfq', id: 'OUTGOING' }, { type: 'Rfq', id: 'INCOMING' }, 'AdminStats'],
    }),
    getIncomingRfqs: builder.query<IncomingRfqsResponse, IncomingRfqsQueryParams | void>({
      query: (params) => ({
        url: '/rfqs/incoming',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.rfqs.map(({ id }) => ({ type: 'Rfq' as const, id })),
              { type: 'Rfq', id: 'INCOMING' },
            ]
          : [{ type: 'Rfq', id: 'INCOMING' }],
    }),
    getOutgoingRfqs: builder.query<OutgoingRfqsResponse, OutgoingRfqsQueryParams | void>({
      query: (params) => ({
        url: '/rfqs/outgoing',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.rfqs.map(({ id }) => ({ type: 'Rfq' as const, id })),
              { type: 'Rfq', id: 'OUTGOING' },
            ]
          : [{ type: 'Rfq', id: 'OUTGOING' }],
    }),
    respondRfq: builder.mutation<{ success: boolean; rfq: Rfq }, RespondRfqInput>({
      query: ({ id, ...body }) => ({
        url: `/rfqs/${id}/respond`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Rfq', id },
        { type: 'Rfq', id: 'INCOMING' },
        { type: 'Rfq', id: 'OUTGOING' },
        'AdminStats',
      ],
    }),
    markRfqHeard: builder.mutation<
      { success: boolean; id: string; audioAlertRead: boolean },
      string
    >({
      query: (id) => ({
        url: `/rfqs/${id}/mark-heard`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Rfq', id },
        { type: 'Rfq', id: 'INCOMING' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateRfqMutation,
  useGetIncomingRfqsQuery,
  useGetOutgoingRfqsQuery,
  useRespondRfqMutation,
  useMarkRfqHeardMutation,
} = rfqApi;

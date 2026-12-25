import type {
  AiMetaResponse,
  AutoCatalogResponse,
  RecalculatePriceRequest,
  RecalculatePriceResponse,
  RestyleBackdropRequest,
  RestyleBackdropResponse,
  StudioEnhanceResponse,
} from '@/types/ai';
import { baseApi } from './baseApi';

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAiMeta: builder.query<AiMetaResponse, void>({
      query: () => '/ai/meta',
      providesTags: [{ type: 'Benchmark', id: 'LIST' }],
    }),
    studioEnhance: builder.mutation<StudioEnhanceResponse, FormData>({
      query: (formData) => ({
        url: '/ai/studio-enhance',
        method: 'POST',
        body: formData,
      }),
    }),
    restyleBackdrop: builder.mutation<RestyleBackdropResponse, RestyleBackdropRequest>({
      query: (body) => ({
        url: '/ai/restyle-backdrop',
        method: 'POST',
        body,
      }),
    }),
    autoCatalog: builder.mutation<AutoCatalogResponse, FormData>({
      query: (formData) => ({
        url: '/ai/auto-catalog',
        method: 'POST',
        body: formData,
      }),
    }),
    recalculatePrice: builder.mutation<RecalculatePriceResponse, RecalculatePriceRequest>({
      query: (body) => ({
        url: '/ai/recalculate-price',
        method: 'POST',
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAiMetaQuery,
  useStudioEnhanceMutation,
  useRestyleBackdropMutation,
  useAutoCatalogMutation,
  useRecalculatePriceMutation,
} = aiApi;

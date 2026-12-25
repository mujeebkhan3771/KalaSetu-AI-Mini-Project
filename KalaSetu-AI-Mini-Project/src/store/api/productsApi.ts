import type {
  MarketplaceQueryParams,
  MarketplaceResponse,
  MyProductsQueryParams,
  MyProductsResponse,
  Product,
  ProductInput,
  ProductUpdateInput,
  PublicImpactSummary,
} from '@/types/commerce';
import { baseApi } from './baseApi';

function cleanParams(params?: object): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined;
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params as Record<string, unknown>)) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'boolean') {
      if (value) cleaned[key] = 'true';
    } else if (typeof value === 'string' || typeof value === 'number') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPublicImpact: builder.query<PublicImpactSummary, void>({
      query: () => '/products/impact-summary',
      providesTags: [{ type: 'Product', id: 'IMPACT' }],
    }),
    getMarketplaceProducts: builder.query<MarketplaceResponse, MarketplaceQueryParams | void>({
      query: (params) => ({
        url: '/products',
        params: cleanParams(params || undefined),
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.products.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),
    getProductById: builder.query<{ success: boolean; product: Product }, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Product', id }],
    }),
    getMyProducts: builder.query<MyProductsResponse, MyProductsQueryParams | void>({
      query: (params) => ({
        url: '/products/mine',
        params: cleanParams(params || undefined),
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.products.map(({ id }) => ({ type: 'MyProducts' as const, id })),
              { type: 'MyProducts', id: 'LIST' },
            ]
          : [{ type: 'MyProducts', id: 'LIST' }],
    }),
    createProduct: builder.mutation<{ success: boolean; product: Product }, ProductInput>({
      query: (body) => ({
        url: '/products',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'MyProducts', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'IMPACT' },
        'AdminStats',
      ],
    }),
    updateProduct: builder.mutation<
      { success: boolean; product: Product },
      { id: string; body: ProductUpdateInput }
    >({
      query: ({ id, body }) => ({
        url: `/products/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'IMPACT' },
        { type: 'MyProducts', id },
        { type: 'MyProducts', id: 'LIST' },
        'AdminStats',
      ],
    }),
    deleteProduct: builder.mutation<{ success: boolean; deleted: boolean; id: string }, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id: 'IMPACT' },
        { type: 'MyProducts', id },
        { type: 'MyProducts', id: 'LIST' },
        'AdminStats',
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPublicImpactQuery,
  useGetMarketplaceProductsQuery,
  useGetProductByIdQuery,
  useGetMyProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;

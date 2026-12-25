export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'SOLD_OUT' | 'ARCHIVED';
export type RfqStatus = 'PENDING' | 'ACCEPTED' | 'COUNTERED' | 'REJECTED' | 'COMPLETED';
export type ExportType = 'GEM_CSV' | 'ONDC_CSV' | 'PDF_LOOKBOOK';
export type MarketplaceSort = 'newest' | 'price_asc' | 'price_desc' | 'popular';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductArtisanSummary {
  id: string;
  name: string;
  state: string | null;
  district: string | null;
  craftCluster: string | null;
  isVerified: boolean;
  preferredLanguage: string;
}

export interface Product {
  id: string;
  artisanId: string;
  artisan: ProductArtisanSummary | null;
  sku: string;
  status: ProductStatus;
  craftCategory: string;
  stateOrigin: string;
  rawImageUrl: string;
  studioImageUrl: string | null;
  studioBackdrop: string;
  voiceNoteUrl: string | null;
  voiceLanguage: string | null;
  rawTranscript: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  craftStoryEn: string;
  craftStoryHi: string;
  materials: string[];
  dimensions: string;
  careInstructionsEn: string;
  careInstructionsHi: string;
  seoTags: string[];
  materialCostInr: number;
  laborHours: number;
  suggestedRetailInr: number;
  suggestedB2bInr: number;
  minFairFloorInr: number;
  finalArtisanPriceInr: number;
  pricingReasonEn: string;
  pricingReasonHi: string;
  stockQty: number;
  moq: number;
  leadTimeDays: number;
  viewsCount: number;
  gemExportReady: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  craftCategory: string;
  stateOrigin: string;
  rawImageUrl: string;
  studioImageUrl?: string | null;
  studioBackdrop?: string;
  voiceNoteUrl?: string | null;
  voiceLanguage?: string;
  rawTranscript?: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  craftStoryEn?: string;
  craftStoryHi?: string;
  materials: string[];
  dimensions?: string;
  careInstructionsEn?: string;
  careInstructionsHi?: string;
  seoTags: string[];
  materialCostInr: number;
  laborHours: number;
  suggestedRetailInr: number;
  suggestedB2bInr: number;
  minFairFloorInr?: number;
  finalArtisanPriceInr: number;
  pricingReasonEn?: string;
  pricingReasonHi?: string;
  stockQty: number;
  moq: number;
  leadTimeDays: number;
  status?: 'DRAFT' | 'PUBLISHED';
  gemExportReady?: boolean;
}

export type ProductUpdateInput = Partial<Omit<ProductInput, 'status'>> & {
  status?: ProductStatus;
};

export interface PublicImpactSummary {
  success: boolean;
  publishedProducts: number;
  verifiedArtisans: number;
  craftCategoriesCount: number;
  statesRepresented: number;
  avgIncomeUpliftPercent: number;
  featuredProducts: Product[];
}

export interface MarketplaceQueryParams {
  search?: string;
  craftCategory?: string;
  stateOrigin?: string;
  minPrice?: number;
  maxPrice?: number;
  maxMoq?: number;
  verifiedOnly?: boolean;
  sort?: MarketplaceSort;
  page?: number;
  limit?: number;
}

export interface MarketplaceResponse {
  success: boolean;
  products: Product[];
  pagination: PaginationMeta;
  facets: {
    categories: string[];
    states: string[];
  };
}

export interface MyProductsQueryParams {
  all?: boolean;
  status?: 'ALL' | ProductStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface MyProductsResponse {
  success: boolean;
  products: Product[];
  pagination: PaginationMeta;
  summary: {
    total: number;
    published: number;
    draft: number;
    soldOut: number;
    archived: number;
    totalViews: number;
    avgUpliftPercent: number;
  };
}

export interface RfqProductSummary {
  id: string;
  titleEn: string;
  titleHi: string;
  sku: string;
  studioImageUrl: string | null;
  rawImageUrl: string;
  finalArtisanPriceInr: number;
  suggestedB2bInr: number;
  moq: number;
  craftCategory: string;
}

export interface RfqBuyerSummary {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  organizationName: string | null;
  state: string | null;
  isVerified: boolean;
}

export interface RfqArtisanSummary {
  id: string;
  name: string;
  phone: string;
  state: string | null;
  district: string | null;
  craftCluster: string | null;
  isVerified: boolean;
}

export interface Rfq {
  id: string;
  productId: string;
  artisanId: string;
  buyerId: string;
  product: RfqProductSummary | null;
  buyer: RfqBuyerSummary | null;
  artisan: RfqArtisanSummary | null;
  quantity: number;
  offeredUnitPriceInr: number;
  counterUnitPriceInr: number | null;
  message: string;
  deliveryState: string;
  status: RfqStatus;
  artisanResponse: string;
  audioAlertRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRfqInput {
  productId: string;
  quantity: number;
  offeredUnitPriceInr: number;
  deliveryState: string;
  message?: string;
}

export interface RespondRfqInput {
  id: string;
  status: 'ACCEPTED' | 'COUNTERED' | 'REJECTED' | 'COMPLETED';
  artisanResponse?: string;
  counterUnitPriceInr?: number;
}

export interface IncomingRfqsQueryParams {
  status?: 'ALL' | RfqStatus;
  scope?: 'mine' | 'all';
  page?: number;
  limit?: number;
}

export interface IncomingRfqsResponse {
  success: boolean;
  rfqs: Rfq[];
  pagination: PaginationMeta;
  unreadAudioCount: number;
  statusCounts: Record<'ALL' | RfqStatus, number>;
}

export interface OutgoingRfqsQueryParams {
  status?: 'ALL' | RfqStatus;
  page?: number;
  limit?: number;
}

export interface OutgoingRfqsResponse {
  success: boolean;
  rfqs: Rfq[];
  pagination: PaginationMeta;
}

export interface ExportLogItem {
  id: string;
  exportType: ExportType;
  recordCount: number;
  admin: {
    id: string;
    name: string;
    role: string;
  } | null;
  createdAt: string;
}

export interface AdminOverview {
  success: boolean;
  kpis: {
    totalArtisans: number;
    verifiedArtisans: number;
    pendingVerificationArtisans: number;
    totalBuyers: number;
    totalProducts: number;
    publishedProducts: number;
    draftProducts: number;
    totalRfqs: number;
    pendingRfqs: number;
    acceptedOrCompletedRfqs: number;
    estimatedGmvInr: number;
    avgIncomeUpliftPercent: number;
    totalExports: number;
  };
  productsByCategory: Array<{
    category: string;
    count: number;
    avgPriceInr: number;
    avgFloorInr: number;
  }>;
  artisansByState: Array<{
    state: string;
    count: number;
  }>;
  rfqsByStatus: Array<{
    status: RfqStatus | string;
    count: number;
    totalValueInr: number;
  }>;
  recentExportLogs: ExportLogItem[];
}

export interface AdminArtisansQueryParams {
  role?: 'ARTISAN' | 'BUYER';
  search?: string;
  verified?: 'ALL' | 'VERIFIED' | 'UNVERIFIED';
  page?: number;
  limit?: number;
}

export interface AdminArtisanItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: 'ARTISAN' | 'BUYER';
  preferredLanguage: string;
  state: string | null;
  district: string | null;
  craftCluster: string | null;
  mosjeBeneficiaryId: string | null;
  organizationName: string | null;
  isVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  productCount: number;
  publishedCount: number;
}

export interface AdminArtisansResponse {
  success: boolean;
  artisans: AdminArtisanItem[];
  pagination: PaginationMeta;
}

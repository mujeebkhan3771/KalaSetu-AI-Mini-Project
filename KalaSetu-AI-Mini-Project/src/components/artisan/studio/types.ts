import type {
  AutoCatalogResponse,
  CostSource,
  CraftsmanshipComplexity,
  FairPricingResult,
  PhotoCoachReport,
  StudioBackdropId,
  StudioEnhanceResult,
} from '@/types/ai';
import type { Product } from '@/types/commerce';

export interface StudioWizardDraft {
  rawFile: File | null;
  rawPreviewUrl: string | null;
  selectedBackdrop: StudioBackdropId;
  studioResult: StudioEnhanceResult | null;
  coachReport: PhotoCoachReport | null;

  voiceLanguage: string;
  audioBlob: Blob | null;
  audioMimeType: string;
  audioPreviewUrl: string | null;
  notesText: string;
  craftCategoryHint: string;
  costHintInput: string;
  hoursHintInput: string;

  savedRawImageUrl: string | null;
  voiceNoteUrl: string | null;
  rawTranscript: string;
  modelUsed: string | null;

  craftCategory: string;
  stateOrigin: string;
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
  pricingReasonEn: string;
  pricingReasonHi: string;
  spokenSummary: string;

  materialCostInr: number;
  laborHours: number;
  costSource: CostSource | null;
  craftsmanshipComplexity: CraftsmanshipComplexity;
  pricing: FairPricingResult | null;
  finalArtisanPriceInr: number;
  stockQty: number;
  moq: number;
  leadTimeDays: number;
  gemExportReady: boolean;

  publishedProduct: Product | null;
}

export function createInitialStudioDraft(defaultLanguage = 'hi-IN', defaultState = ''): StudioWizardDraft {
  return {
    rawFile: null,
    rawPreviewUrl: null,
    selectedBackdrop: 'warm-stone',
    studioResult: null,
    coachReport: null,

    voiceLanguage: defaultLanguage || 'hi-IN',
    audioBlob: null,
    audioMimeType: '',
    audioPreviewUrl: null,
    notesText: '',
    craftCategoryHint: '',
    costHintInput: '',
    hoursHintInput: '',

    savedRawImageUrl: null,
    voiceNoteUrl: null,
    rawTranscript: '',
    modelUsed: null,

    craftCategory: 'Handloom Textiles',
    stateOrigin: defaultState || '',
    titleEn: '',
    titleHi: '',
    descriptionEn: '',
    descriptionHi: '',
    craftStoryEn: '',
    craftStoryHi: '',
    materials: [],
    dimensions: '',
    careInstructionsEn: '',
    careInstructionsHi: '',
    seoTags: [],
    pricingReasonEn: '',
    pricingReasonHi: '',
    spokenSummary: '',

    materialCostInr: 0,
    laborHours: 0,
    costSource: null,
    craftsmanshipComplexity: 'STANDARD',
    pricing: null,
    finalArtisanPriceInr: 0,
    stockQty: 10,
    moq: 5,
    leadTimeDays: 7,
    gemExportReady: true,

    publishedProduct: null,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

export function mimeToAudioExt(mime: string): string {
  const base = mime.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/mp4' || base === 'audio/x-m4a' || base === 'audio/m4a') return 'm4a';
  if (base === 'audio/ogg') return 'ogg';
  if (base === 'audio/mpeg' || base === 'audio/mp3') return 'mp3';
  if (base === 'audio/wav') return 'wav';
  return 'webm';
}

export function mapAutoCatalogResponseToDraft(
  res: AutoCatalogResponse,
  fallbackStateOrigin: string,
): Partial<StudioWizardDraft> {
  return {
    savedRawImageUrl: res.media.rawImageUrl,
    voiceNoteUrl: res.media.voiceNoteUrl,
    rawTranscript: res.catalog.rawTranscript,
    modelUsed: res.meta.modelUsed,
    craftCategory: res.catalog.craftCategory,
    stateOrigin: res.catalog.stateOrigin || fallbackStateOrigin,
    titleEn: res.catalog.titleEn,
    titleHi: res.catalog.titleHi,
    descriptionEn: res.catalog.descriptionEn,
    descriptionHi: res.catalog.descriptionHi,
    craftStoryEn: res.catalog.craftStoryEn,
    craftStoryHi: res.catalog.craftStoryHi,
    materials: res.catalog.materials,
    dimensions: res.catalog.dimensions,
    careInstructionsEn: res.catalog.careInstructionsEn,
    careInstructionsHi: res.catalog.careInstructionsHi,
    seoTags: res.catalog.seoTags,
    pricingReasonEn: res.catalog.pricingReasonEn,
    pricingReasonHi: res.catalog.pricingReasonHi,
    spokenSummary: res.catalog.spokenSummary,
    materialCostInr: res.catalog.materialCostInr,
    laborHours: res.catalog.laborHours,
    costSource: res.meta.costSource ?? res.catalog.costSource ?? null,
    craftsmanshipComplexity: res.catalog.craftsmanshipComplexity,
    pricing: res.pricing,
    finalArtisanPriceInr: res.pricing.suggestedRetailInr,
    moq: res.pricing.recommendedMoq,
  };
}

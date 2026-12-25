export type StudioBackdropId =
  | 'warm-stone'
  | 'pure-white'
  | 'heritage-linen'
  | 'obsidian-gallery'
  | 'transparent';

export type SegmentationMode = 'ai-onnx' | 'sharp-fallback';
export type CraftsmanshipComplexity = 'STANDARD' | 'INTRICATE' | 'MASTERWORK';
export type PhotoCoachVerdict = 'STUDIO_READY' | 'GOOD_WITH_ENHANCEMENT' | 'RETAKE_SUGGESTED';
export type CostSource = 'manual' | 'voice-ai' | 'default';

export interface StudioBackdropPreset {
  id: StudioBackdropId;
  label: string;
  description: string;
  idealFor: string;
  innerColor: string | null;
  outerColor: string | null;
  isDark: boolean;
}

export interface CraftBenchmarkPublic {
  id: string;
  craftCategory: string;
  typicalRegion: string;
  avgRetailMinInr: number;
  avgRetailMaxInr: number;
  avgB2bMinInr: number;
  avgB2bMaxInr: number;
  skilledHourlyRateInr: number;
  marketNotes: string;
}

export interface SupportedAiLanguage {
  code: string;
  label: string;
  nativeName: string;
}

export interface AiMetaResponse {
  success: boolean;
  benchmarks: CraftBenchmarkPublic[];
  backdrops: StudioBackdropPreset[];
  languages: SupportedAiLanguage[];
  ai: {
    configured: boolean;
    cascade: string[];
  };
}

export interface StudioEnhanceResult {
  rawImageUrl: string | null;
  cutoutUrl: string;
  studioImageUrl: string;
  backdrop: StudioBackdropId;
  segmentationMode: SegmentationMode;
  dimensions: { width: number; height: number };
  processingMs: number;
}

export interface PhotoCoachReport {
  overallScore: number;
  scores: {
    lighting: number;
    framing: number;
    sharpness: number;
    backgroundCleanliness: number;
  };
  verdict: PhotoCoachVerdict;
  tipsEn: string[];
  tipsHi: string[];
  detectedCraftType: string;
  modelUsed: string;
  latencyMs: number;
}

export interface StudioEnhanceResponse {
  success: boolean;
  studio: StudioEnhanceResult;
  coach: PhotoCoachReport | null;
}

export interface RestyleBackdropRequest {
  cutoutUrl: string;
  backdrop: StudioBackdropId;
}

export interface RestyleBackdropResponse {
  success: boolean;
  studio: StudioEnhanceResult;
}

export interface FairPricingResult {
  minFairFloorInr: number;
  minB2bFloorInr: number;
  suggestedRetailInr: number;
  suggestedB2bInr: number;
  recommendedMoq: number;
  complexity: CraftsmanshipComplexity;
  complexityMultiplier: number;
  marginBreakdown: {
    materialCostInr: number;
    laborHours: number;
    skilledHourlyRateInr: number;
    fairLaborValueInr: number;
    baseProductionCostInr: number;
    packagingAndOverheadInr: number;
    artisanNetProfitRetailInr: number;
    artisanNetProfitB2bInr: number;
    retailMarginPercent: number;
  };
  benchmarkUsed: {
    craftCategory: string;
    typicalRegion: string;
    avgRetailMinInr: number;
    avgRetailMaxInr: number;
    avgB2bMinInr: number;
    avgB2bMaxInr: number;
    skilledHourlyRateInr: number;
  };
  floorEnforced: boolean;
}

export interface SmartCatalogResult {
  rawTranscript: string;
  voiceLanguage: string;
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
  extractedMaterialCostInr: number;
  extractedLaborHours: number;
  materialCostInr: number;
  laborHours: number;
  costSource?: CostSource;
  craftsmanshipComplexity: CraftsmanshipComplexity;
  aiSuggestedRetailInr: number;
  aiSuggestedB2bInr: number;
  pricingReasonEn: string;
  pricingReasonHi: string;
  spokenSummary: string;
}

export interface AutoCatalogResponse {
  success: boolean;
  media: {
    rawImageUrl: string;
    voiceNoteUrl: string | null;
  };
  catalog: SmartCatalogResult;
  pricing: FairPricingResult;
  meta: {
    modelUsed: string;
    latencyMs: number;
    costSource?: CostSource;
  };
}

export interface RecalculatePriceRequest {
  craftCategory: string;
  materialCostInr: number;
  laborHours: number;
  craftsmanshipComplexity?: CraftsmanshipComplexity;
  currentAiRetailInr?: number;
  currentAiB2bInr?: number;
}

export interface RecalculatePriceResponse {
  success: boolean;
  pricing: FairPricingResult;
}

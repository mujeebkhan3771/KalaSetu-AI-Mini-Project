import { baseApi } from './baseApi';

export interface DatabaseCheck {
  status: 'up' | 'down';
  readyState: number;
  readyStateLabel: string;
  pingMs: number | null;
  databaseName: string | null;
  error?: string;
}

export interface UploadDirectoryCheck {
  name: 'raw' | 'studio' | 'audio';
  ready: boolean;
  error?: string;
}

export interface UploadsCheck {
  status: 'ready' | 'unavailable';
  driver: string;
  baseDir: string;
  directories: UploadDirectoryCheck[];
}

export interface AiCheck {
  configured: boolean;
  primaryKeyConfigured?: boolean;
  fallbackKeyConfigured?: boolean;
  primaryModel: string;
  fallbackModel: string;
  liteModel: string;
  cascade: string[];
  perModelTimeoutMs: number;
}

export interface SmtpCheck {
  configured: boolean;
  host: string | null;
  port: number | null;
  secure: boolean;
  user: string | null;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  project: string;
  phase: string;
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  checks: {
    database: DatabaseCheck;
    uploads: UploadsCheck;
    ai: AiCheck;
    smtp: SmtpCheck;
  };
}

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthResponse, void>({
      query: () => '/health',
    }),
  }),
  overrideExisting: false,
});

export const { useGetHealthQuery } = healthApi;

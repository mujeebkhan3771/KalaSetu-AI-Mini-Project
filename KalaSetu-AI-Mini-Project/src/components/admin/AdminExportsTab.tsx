import {
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Filter,
  Globe2,
  History,
  Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useGetAiMetaQuery } from '@/store/api/aiApi';
import { baseApi } from '@/store/api/baseApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCredentials, setCredentials } from '@/store/slices/authSlice';
import { INDIAN_STATES } from '@/types/auth';
import type { AdminOverview, ExportType } from '@/types/commerce';
import { type AdminExportKind, downloadAdminExport } from '@/utils/downloadExport';
import { formatShortDateTime } from '@/utils/format';

const EXPORT_TYPE_LABELS: Record<ExportType, { label: string; style: string }> = {
  GEM_CSV: { label: 'GeM CSV', style: 'bg-indigo-slate text-amber-200' },
  ONDC_CSV: { label: 'ONDC CSV', style: 'bg-emerald-trust/12 text-emerald-trust' },
  PDF_LOOKBOOK: { label: 'PDF Lookbook', style: 'bg-royal-terracotta/12 text-royal-terracotta' },
};

interface AdminExportsTabProps {
  overview?: AdminOverview;
}

export function AdminExportsTab({ overview }: AdminExportsTabProps) {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const { data: aiMeta } = useGetAiMetaQuery();

  const [craftCategory, setCraftCategory] = useState('');
  const [stateOrigin, setStateOrigin] = useState('');
  const [downloading, setDownloading] = useState<AdminExportKind | null>(null);

  const benchmarks = aiMeta?.benchmarks ?? [];
  const logs = overview?.recentExportLogs ?? [];

  const handleExport = async (kind: AdminExportKind, label: string) => {
    setDownloading(kind);
    const query: Record<string, string> = {};
    if (craftCategory) query.craftCategory = craftCategory;
    if (stateOrigin) query.stateOrigin = stateOrigin;

    try {
      const filename = await downloadAdminExport(kind, accessToken, {
        query,
        onTokenRefreshed: (nextToken, nextUser) => {
          dispatch(setCredentials({ accessToken: nextToken, user: nextUser }));
        },
        onAuthFailed: () => {
          dispatch(clearCredentials());
        },
      });
      dispatch(baseApi.util.invalidateTags(['AdminStats']));
      toast.success(`${label} downloaded`, { description: filename });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Export download failed';
      toast.error(message);
    } finally {
      setDownloading(null);
    }
  };

  const exportCards: Array<{
    kind: AdminExportKind;
    title: string;
    badge: string;
    icon: typeof FileSpreadsheet;
    accent: string;
    btnStyle: string;
    highlights: string[];
  }> = [
    {
      kind: 'gem-csv',
      title: 'GeM (Government e-Marketplace) CSV',
      badge: 'Institutional',
      icon: FileSpreadsheet,
      accent: 'bg-indigo-slate text-amber-300',
      btnStyle: 'bg-indigo-slate text-heritage-ivory hover:bg-indigo-slate-soft',
      highlights: [
        'UTF-8 BOM encoded for clean Hindi script in Excel',
        'Includes MoSJE Beneficiary IDs & cluster tags',
        'Retail, B2B & enforceable fair-floor columns + studio URLs',
      ],
    },
    {
      kind: 'ondc-csv',
      title: 'ONDC Open Network Catalog CSV',
      badge: 'Open Commerce',
      icon: Globe2,
      accent: 'bg-emerald-trust/12 text-emerald-trust',
      btnStyle: 'bg-emerald-trust text-white hover:bg-emerald-700',
      highlights: [
        'ONDC-mapped category taxonomy & descriptors',
        'MRP, B2B price, stock qty, MOQ & time-to-ship',
        'Country/state origin & returnable/cancellable flags',
      ],
    },
    {
      kind: 'pdf-lookbook',
      title: 'MoSJE Heritage Catalog PDF Lookbook',
      badge: 'Executive PDF',
      icon: BookOpen,
      accent: 'bg-royal-terracotta/12 text-royal-terracotta',
      btnStyle: 'bg-gradient-to-r from-royal-terracotta to-ochre-gold text-white hover:brightness-110',
      highlights: [
        'Branded indigo & terracotta executive layout',
        'Embedded high-resolution studio craft thumbnails',
        'Ideal for trade fairs, ministries & buyer delegations',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Scope Filters */}
      <div className="glass-heritage flex flex-col gap-3.5 rounded-3xl p-5 sm:flex-row sm:items-end">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-slate sm:pb-2.5 sm:pr-2">
          <Filter className="h-4 w-4 text-royal-terracotta" />
          Export Scope
        </div>

        <div className="flex-1">
          <label htmlFor="ex-cat" className="mb-1 block text-xs font-bold text-indigo-slate/75">
            Craft Category (optional)
          </label>
          <select
            id="ex-cat"
            value={craftCategory}
            onChange={(e) => setCraftCategory(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-slate outline-none"
          >
            <option value="">All Published Craft Categories</option>
            {benchmarks.map((bm) => (
              <option key={bm.id} value={bm.craftCategory}>
                {bm.craftCategory}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="ex-state" className="mb-1 block text-xs font-bold text-indigo-slate/75">
            Origin State (optional)
          </label>
          <select
            id="ex-state"
            value={stateOrigin}
            onChange={(e) => setStateOrigin(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-slate outline-none"
          >
            <option value="">All Indian States &amp; UTs</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3 Executive Export Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {exportCards.map((card) => {
          const isBusy = downloading === card.kind;
          return (
            <article
              key={card.kind}
              className="glass-heritage flex flex-col justify-between rounded-3xl p-6 transition hover:shadow-xl"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.accent}`}
                  >
                    <card.icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-warm-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-slate/75">
                    {card.badge}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold leading-snug text-indigo-slate">
                  {card.title}
                </h3>

                <ul className="mt-4 space-y-2 text-xs text-crisp-ink/75">
                  {card.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-trust" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={downloading !== null}
                onClick={() => void handleExport(card.kind, card.title)}
                className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold shadow-md transition disabled:cursor-not-allowed disabled:opacity-60 ${card.btnStyle}`}
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isBusy ? 'Generating Export…' : 'Download Export'}
              </button>
            </article>
          );
        })}
      </div>

      {/* Recent Export Audit Log */}
      <section className="glass-heritage overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between gap-2 border-b border-indigo-slate/8 bg-white/70 px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-royal-terracotta" />
            <h3 className="font-display text-lg font-bold text-indigo-slate">
              Recent Export Audit Log
            </h3>
          </div>
          <span className="text-xs font-semibold text-crisp-ink/60">Last {logs.length} exports</span>
        </div>

        {logs.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-crisp-ink/60">
            No exports generated yet. Downloads above will automatically log here for MoSJE auditability.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-indigo-slate/8 bg-warm-sand/55 text-[11px] font-bold uppercase tracking-wider text-indigo-slate/65">
                <tr>
                  <th className="px-6 py-3">Export Format</th>
                  <th className="px-4 py-3">Records Exported</th>
                  <th className="px-4 py-3">Generated By</th>
                  <th className="px-6 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-slate/8 bg-white/75">
                {logs.map((log) => {
                  const meta = EXPORT_TYPE_LABELS[log.exportType];
                  return (
                    <tr key={log.id} className="hover:bg-heritage-ivory/90">
                      <td className="px-6 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.style}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-indigo-slate">
                        {log.recordCount} product{log.recordCount === 1 ? '' : 's'}
                      </td>
                      <td className="px-4 py-3 text-crisp-ink/80">
                        <span className="font-semibold text-indigo-slate">
                          {log.admin?.name || 'Officer'}
                        </span>
                        {log.admin?.role && (
                          <span className="ml-2 rounded bg-warm-sand px-1.5 py-0.5 text-[10px] font-bold text-indigo-slate/70">
                            {log.admin.role}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-right text-crisp-ink/65">
                        {formatShortDateTime(log.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Clock,
  Download,
  IndianRupee,
  Loader2,
  MapPin,
  Package,
  PieChart as PieChartIcon,
  Send,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminOverview } from '@/types/commerce';
import { formatInr } from '@/utils/format';

const RFQ_STATUS_COLORS: Record<string, string> = {
  PENDING: '#D97706',
  COUNTERED: '#C25934',
  ACCEPTED: '#059669',
  COMPLETED: '#0F172A',
  REJECTED: '#DC2626',
};

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  payload?: Record<string, unknown>;
}

function CategoryPriceTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload as { count?: number } | undefined;
  return (
    <div className="rounded-2xl border border-indigo-slate/15 bg-indigo-slate/95 px-3.5 py-2.5 text-xs text-heritage-ivory shadow-xl backdrop-blur-md">
      <p className="font-bold text-amber-200">{label}</p>
      {typeof row?.count === 'number' && (
        <p className="text-[10px] text-heritage-ivory/65">{row.count} digitized craft(s)</p>
      )}
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-bold">{formatInr(Number(entry.value ?? 0))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StateTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-indigo-slate/15 bg-indigo-slate/95 px-3.5 py-2 text-xs text-heritage-ivory shadow-xl">
      <p className="font-bold text-amber-200">{label}</p>
      <p className="mt-0.5 font-semibold">{payload[0]?.value ?? 0} artisan(s)</p>
    </div>
  );
}

function RfqPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload as { status?: string; count?: number; totalValueInr?: number } | undefined;
  if (!item) return null;
  return (
    <div className="rounded-2xl border border-indigo-slate/15 bg-indigo-slate/95 px-3.5 py-2.5 text-xs text-heritage-ivory shadow-xl">
      <p className="font-bold text-amber-200">{item.status}</p>
      <p className="mt-0.5">Count: <strong>{item.count ?? 0}</strong></p>
      <p>Value: <strong>{formatInr(item.totalValueInr ?? 0)}</strong></p>
    </div>
  );
}

function ChartEmpty({ icon: Icon, title, subtitle }: { icon: typeof BarChart3; title: string; subtitle: string }) {
  return (
    <div className="flex h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-slate/15 bg-warm-sand/35 px-6 text-center">
      <Icon className="h-8 w-8 text-royal-terracotta/50" />
      <p className="mt-3 text-xs font-bold text-indigo-slate">{title}</p>
      <p className="mt-1 max-w-xs text-[11px] text-crisp-ink/60">{subtitle}</p>
    </div>
  );
}

interface AdminOverviewTabProps {
  overview?: AdminOverview;
  isLoading: boolean;
  onJumpToPending: () => void;
}

export function AdminOverviewTab({
  overview,
  isLoading,
  onJumpToPending,
}: AdminOverviewTabProps) {
  if (isLoading && !overview) {
    return (
      <div className="glass-heritage rounded-3xl py-20 text-center text-xs text-crisp-ink/60">
        <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-royal-terracotta" />
        Aggregating live MoSJE impact analytics…
      </div>
    );
  }

  const kpis = overview?.kpis;
  const categoryData = overview?.productsByCategory ?? [];
  const stateData = overview?.artisansByState ?? [];
  const rfqData = overview?.rfqsByStatus ?? [];

  const cards = [
    {
      label: 'Artisans Onboarded',
      value: (kpis?.totalArtisans ?? 0).toLocaleString('en-IN'),
      icon: Users,
      tone: 'bg-indigo-slate text-amber-300',
      sub: (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-trust/12 px-2 py-0.5 text-[10px] font-bold text-emerald-trust">
          <BadgeCheck className="h-3 w-3" />
          {kpis?.verifiedArtisans ?? 0} verified
        </span>
      ),
      onClick: undefined,
    },
    {
      label: 'Pending Verification',
      value: (kpis?.pendingVerificationArtisans ?? 0).toLocaleString('en-IN'),
      icon: Clock,
      tone: 'bg-ochre-gold/15 text-ochre-gold',
      sub: (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-royal-terracotta">
          Review queue <ArrowUpRight className="h-3 w-3" />
        </span>
      ),
      onClick: onJumpToPending,
    },
    {
      label: 'Digitized Crafts',
      value: `${kpis?.publishedProducts ?? 0} / ${kpis?.totalProducts ?? 0}`,
      icon: Package,
      tone: 'bg-royal-terracotta/12 text-royal-terracotta',
      sub: (
        <span className="text-[11px] text-crisp-ink/60">
          {kpis?.publishedProducts ?? 0} published · {kpis?.draftProducts ?? 0} draft
        </span>
      ),
      onClick: undefined,
    },
    {
      label: 'B2B RFQ Pipeline',
      value: (kpis?.totalRfqs ?? 0).toLocaleString('en-IN'),
      icon: Send,
      tone: 'bg-indigo-slate/10 text-indigo-slate',
      sub: (
        <span className="text-[11px] text-crisp-ink/60">
          <strong className="text-emerald-trust">{kpis?.acceptedOrCompletedRfqs ?? 0}</strong> won ·{' '}
          <strong className="text-ochre-gold">{kpis?.pendingRfqs ?? 0}</strong> pending
        </span>
      ),
      onClick: undefined,
    },
    {
      label: 'Estimated B2B GMV',
      value: formatInr(kpis?.estimatedGmvInr ?? 0),
      icon: IndianRupee,
      tone: 'bg-emerald-trust/12 text-emerald-trust',
      sub: (
        <span className="text-[11px] text-crisp-ink/60">
          Accepted &amp; completed RFQs
        </span>
      ),
      onClick: undefined,
    },
    {
      label: 'Avg Fair-Wage Uplift',
      value: `+${kpis?.avgIncomeUpliftPercent ?? 0}%`,
      icon: TrendingUp,
      tone: 'bg-gradient-to-br from-royal-terracotta to-ochre-gold text-white',
      sub: (
        <span className="inline-flex items-center gap-1 rounded-full bg-warm-sand px-2 py-0.5 text-[10px] font-bold text-indigo-slate">
          <Download className="h-3 w-3 text-royal-terracotta" />
          {kpis?.totalExports ?? 0} exports
        </span>
      ),
      onClick: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const Wrapper = card.onClick ? 'button' : 'div';
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Wrapper
                type={card.onClick ? 'button' : undefined}
                onClick={card.onClick}
                className={`glass-heritage flex w-full items-start justify-between gap-4 rounded-3xl p-5 text-left transition ${
                  card.onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:border-royal-terracotta/35 hover:shadow-xl' : ''
                }`}
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-slate/55">
                    {card.label}
                  </p>
                  <p className="truncate font-display text-3xl font-bold tracking-tight text-indigo-slate">
                    {card.value}
                  </p>
                  <div>{card.sub}</div>
                </div>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.tone}`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </Wrapper>
            </motion.div>
          );
        })}
      </div>

      {/* Chart 1: Fair-Wage vs Avg Selling Price */}
      <section className="glass-heritage rounded-3xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-indigo-slate">
              Fair-Wage Floor vs. Average Selling Price by Craft Category
            </h2>
            <p className="text-xs text-crisp-ink/60">
              Compares deterministic fair-wage minimum floors against average artisan listing prices (INR).
            </p>
          </div>
        </div>

        {categoryData.length === 0 ? (
          <ChartEmpty
            icon={BarChart3}
            title="No digitized crafts yet"
            subtitle="Once artisans publish listings, category-level selling prices vs. fair-wage floors will appear here."
          />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300} minWidth={0}>
              <BarChart data={categoryData} margin={{ top: 10, right: 16, left: 4, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  interval={0}
                  angle={categoryData.length > 4 ? -18 : 0}
                  textAnchor={categoryData.length > 4 ? 'end' : 'middle'}
                  height={categoryData.length > 4 ? 58 : 30}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#334155' }}
                  tickFormatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                />
                <Tooltip content={<CategoryPriceTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="avgFloorInr"
                  name="Avg Fair Floor (₹)"
                  fill="#059669"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={42}
                />
                <Bar
                  dataKey="avgPriceInr"
                  name="Avg Selling Price (₹)"
                  fill="#C25934"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Bottom 2 Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 2: Artisan Clusters by State */}
        <section className="glass-heritage rounded-3xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-indigo-slate">
              Artisan Clusters by State
            </h2>
            <p className="text-xs text-crisp-ink/60">
              Geographic distribution of onboarded artisan accounts across Indian states &amp; UTs.
            </p>
          </div>

          {stateData.length === 0 ? (
            <ChartEmpty
              icon={MapPin}
              title="No artisans onboarded yet"
              subtitle="State-wise cluster distribution updates live as artisans register or are provisioned."
            />
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height={300} minWidth={0}>
                <BarChart
                  data={stateData.slice(0, 10)}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 16, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis
                    type="category"
                    dataKey="state"
                    width={108}
                    tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 600 }}
                  />
                  <Tooltip content={<StateTooltip />} />
                  <Bar dataKey="count" name="Artisans" radius={[0, 8, 8, 0]} maxBarSize={26}>
                    {stateData.slice(0, 10).map((entry, idx) => (
                      <Cell key={entry.state} fill={idx % 2 === 0 ? '#1E293B' : '#D97706'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Chart 3: B2B RFQ Status & Deal Value Mix */}
        <section className="glass-heritage rounded-3xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-indigo-slate">
              B2B RFQ Status &amp; Deal Value Mix
            </h2>
            <p className="text-xs text-crisp-ink/60">
              Volume share and cumulative INR deal value across each negotiation stage.
            </p>
          </div>

          {rfqData.length === 0 ? (
            <ChartEmpty
              icon={PieChartIcon}
              title="No B2B RFQs submitted yet"
              subtitle="Buyer bulk quote statuses and cumulative deal values will display once sourcing begins."
            />
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
              <div className="h-[260px] sm:col-span-6">
                <ResponsiveContainer width="100%" height={260} minWidth={0}>
                  <PieChart>
                    <Pie
                      data={rfqData}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={92}
                      paddingAngle={3}
                    >
                      {rfqData.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={RFQ_STATUS_COLORS[entry.status] ?? '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<RfqPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 sm:col-span-6">
                {rfqData.map((entry) => (
                  <div
                    key={entry.status}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-warm-sand/60 px-3.5 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-bold text-indigo-slate">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: RFQ_STATUS_COLORS[entry.status] ?? '#64748B' }}
                      />
                      {entry.status}
                      <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] text-indigo-slate/70">
                        {entry.count}
                      </span>
                    </span>
                    <span className="font-extrabold text-indigo-slate">
                      {formatInr(entry.totalValueInr)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BadgeCheck,
  Clock,
  Download,
  Inbox,
  KeyRound,
  Languages,
  LogOut,
  Package,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { IncomingRfqsTab } from '@/components/artisan/IncomingRfqsTab';
import { MyCatalogTab } from '@/components/artisan/MyCatalogTab';
import { SmartStudioWizard } from '@/components/artisan/studio/SmartStudioWizard';
import { ChangePasswordModal } from '@/components/common/ChangePasswordModal';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useLanguage } from '@/context/LanguageContext';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useLogoutMutation } from '@/store/api/authApi';
import { useGetMyProductsQuery } from '@/store/api/productsApi';
import { useGetIncomingRfqsQuery } from '@/store/api/rfqApi';
import { useAppSelector } from '@/store/hooks';
import { stopSpeaking } from '@/utils/speech';

type WorkspaceTab = 'studio' | 'catalog' | 'rfqs';

export default function ArtisanWorkspacePage() {
  const { lang, toggleLang } = useLanguage();
  const { canInstall, promptInstall } = usePwaInstall();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const { data: myProductsMeta } = useGetMyProductsQuery({ status: 'ALL', limit: 1 });
  const { data: rfqMeta } = useGetIncomingRfqsQuery(
    { status: 'ALL', limit: 1 },
    { pollingInterval: 30_000 },
  );

  if (!user) return null;

  const productCount = myProductsMeta?.summary.total ?? 0;
  const unreadAudioCount = rfqMeta?.unreadAudioCount ?? 0;

  const switchTab = (tab: WorkspaceTab) => {
    stopSpeaking();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    stopSpeaking();
    await logout().unwrap().catch(() => undefined);
    toast.success(lang === 'hi' ? 'सफलतापूर्वक लॉग आउट हो गए' : 'Signed out safely');
    navigate('/login', { replace: true });
  };

  const tabs = [
    {
      id: 'studio' as const,
      icon: Sparkles,
      en: 'AI Smart Studio',
      hi: 'AI स्मार्ट स्टूडियो',
      mobileEn: 'Studio',
      mobileHi: 'स्टूडियो',
      badge: null as number | null,
      pulse: false,
    },
    {
      id: 'catalog' as const,
      icon: Package,
      en: 'My Crafts',
      hi: 'मेरे शिल्प',
      mobileEn: 'Crafts',
      mobileHi: 'शिल्प',
      badge: productCount,
      pulse: false,
    },
    {
      id: 'rfqs' as const,
      icon: Inbox,
      en: 'Buyer Orders / RFQs',
      hi: 'खरीदार ऑर्डर',
      mobileEn: 'Orders',
      mobileHi: 'ऑर्डर',
      badge: unreadAudioCount,
      pulse: unreadAudioCount > 0,
    },
  ];

  return (
    <div className="heritage-mesh relative min-h-screen overflow-x-clip pb-24 md:pb-12">
      <div className="bg-loom-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 border-b border-indigo-slate/10 bg-heritage-ivory/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="KalaSetu AI Home" className="shrink-0">
              <BrandLogo variant="dark" size="sm" />
            </Link>

            <div className="hidden min-w-0 border-l border-indigo-slate/12 pl-3 sm:block">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-bold text-indigo-slate">{user.name}</span>
                {user.isVerified ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-trust/12 px-2 py-0.5 text-[10px] font-bold text-emerald-trust">
                    <BadgeCheck className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-ochre-gold/12 px-2 py-0.5 text-[10px] font-bold text-ochre-gold">
                    <Clock className="h-3 w-3" />
                    Pending
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-crisp-ink/60">
                {user.craftCluster || [user.district, user.state].filter(Boolean).join(', ') || 'Artisan Smart Studio'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canInstall && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-trust/30 bg-emerald-trust/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-trust hover:bg-emerald-trust/15"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {lang === 'hi' ? 'ऐप इंस्टॉल' : 'Install App'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between English and Hindi"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white px-2.5 py-1.5 text-[11px] font-bold text-indigo-slate hover:bg-warm-sand"
            >
              <Languages className="h-3.5 w-3.5 text-royal-terracotta" />
              {lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
            </button>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              title="Change Password"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-slate hover:bg-warm-sand"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {lang === 'hi' ? 'पासवर्ड बदलें' : 'Password'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              title="Logout"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-slate px-3.5 py-1.5 text-xs font-semibold text-heritage-ivory hover:bg-indigo-slate-soft disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{lang === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pt-6 sm:px-7">
        {/* Must-change-password banner */}
        {user.mustChangePassword && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ochre-gold/35 bg-amber-50/95 px-4 py-3 text-xs text-amber-950 shadow-xs">
            <span className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 text-ochre-gold" />
              {lang === 'hi'
                ? 'सुरक्षा के लिए कृपया अपना पासवर्ड बदल लें।'
                : 'Security notice: Please update your temporary password.'}
            </span>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="cursor-pointer rounded-full bg-ochre-gold px-3.5 py-1 font-bold text-white hover:bg-amber-700"
            >
              {lang === 'hi' ? 'अभी बदलें' : 'Update Now'}
            </button>
          </div>
        )}

        {/* Desktop 3-Tab Pill Bar */}
        <nav
          aria-label="Artisan workspace tabs"
          className="mb-6 hidden grid-cols-3 gap-2 rounded-3xl border border-indigo-slate/10 bg-white/80 p-1.5 shadow-sm backdrop-blur-md md:grid"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`relative flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition ${
                  active
                    ? 'bg-indigo-slate text-heritage-ivory shadow-md'
                    : 'text-crisp-ink/75 hover:bg-warm-sand hover:text-indigo-slate'
                }`}
              >
                <tab.icon
                  className={`h-4 w-4 ${active ? 'text-amber-300' : 'text-royal-terracotta'}`}
                />
                <span>{lang === 'hi' ? tab.hi : tab.en}</span>
                {tab.badge !== null && tab.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      tab.pulse
                        ? 'animate-pulse bg-royal-terracotta text-white'
                        : active
                          ? 'bg-white/20 text-amber-200'
                          : 'bg-warm-sand text-indigo-slate'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Tab View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`workspace-${activeTab}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === 'studio' && (
              <SmartStudioWizard onGoToMyCrafts={() => switchTab('catalog')} />
            )}
            {activeTab === 'catalog' && (
              <MyCatalogTab onNewCraft={() => switchTab('studio')} />
            )}
            {activeTab === 'rfqs' && <IncomingRfqsTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Sticky Bottom Icon Bar */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-indigo-slate/12 bg-heritage-ivory/95 px-3 py-2 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.2)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold transition ${
                  active ? 'bg-indigo-slate text-amber-200' : 'text-indigo-slate/65'
                }`}
              >
                <div className="relative">
                  <tab.icon className="h-5 w-5" />
                  {tab.badge !== null && tab.badge > 0 && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-extrabold text-white ${
                        tab.pulse ? 'animate-pulse bg-royal-terracotta' : 'bg-emerald-trust'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span>{lang === 'hi' ? tab.mobileHi : tab.mobileEn}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
    </div>
  );
}

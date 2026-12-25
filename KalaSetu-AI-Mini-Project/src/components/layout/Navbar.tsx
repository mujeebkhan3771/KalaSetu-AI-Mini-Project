import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, Languages, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useLanguage } from '@/context/LanguageContext';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { useLogoutMutation } from '@/store/api/authApi';
import { useAppSelector } from '@/store/hooks';
import { getRoleHomePath, getRoleLabel } from '@/types/auth';

const NAV_ITEMS = [
  { href: '#ai-pillars', en: 'AI Studio', hi: 'AI स्टूडियो', isRoute: false },
  { href: '#how-it-works', en: 'How It Works', hi: 'कैसे काम करे', isRoute: false },
  { href: '#craft-clusters', en: 'Craft Clusters', hi: 'शिल्प क्लस्टर', isRoute: false },
  { href: '#impact', en: 'Impact', hi: 'प्रभाव', isRoute: false },
  { href: '/marketplace', en: 'Marketplace', hi: 'मार्केटप्लेस', isRoute: true },
] as const;

export function Navbar() {
  const { lang, toggleLang } = useLanguage();
  const { canInstall, promptInstall } = usePwaInstall();
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleAnchorClick = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    await logout().unwrap().catch(() => undefined);
    setMobileOpen(false);
    toast.success(lang === 'hi' ? 'सफलतापूर्वक लॉग आउट हो गए' : 'Signed out safely');
    navigate('/', { replace: true });
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-indigo-slate/10 bg-heritage-ivory/88 shadow-lg shadow-indigo-slate/6 backdrop-blur-xl'
          : 'border-b border-transparent bg-heritage-ivory/55 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="KalaSetu AI Home" className="shrink-0">
          <BrandLogo variant="dark" size="md" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) =>
            item.isRoute ? (
              <Link
                key={item.href}
                to={item.href}
                className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                  location.pathname === item.href
                    ? 'bg-royal-terracotta/12 text-royal-terracotta'
                    : 'text-crisp-ink/75 hover:bg-indigo-slate/6 hover:text-indigo-slate'
                }`}
              >
                {lang === 'hi' ? item.hi : item.en}
              </Link>
            ) : (
              <button
                key={item.href}
                type="button"
                onClick={() => handleAnchorClick(item.href)}
                className="cursor-pointer rounded-full px-3.5 py-2 text-[13px] font-semibold text-crisp-ink/75 transition hover:bg-indigo-slate/6 hover:text-indigo-slate"
              >
                {lang === 'hi' ? item.hi : item.en}
              </button>
            ),
          )}
        </nav>

        {/* Desktop right controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          {canInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-trust/30 bg-emerald-trust/10 px-3 py-1.5 text-xs font-bold text-emerald-trust transition hover:bg-emerald-trust/15"
            >
              <Download className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'ऐप इंस्टॉल' : 'Install App'}
            </button>
          )}
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language between English and Hindi"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white/80 px-3 py-1.5 text-xs font-bold text-indigo-slate shadow-2xs transition hover:border-royal-terracotta/35 hover:bg-white"
          >
            <Languages className="h-3.5 w-3.5 text-royal-terracotta" />
            <span className={lang === 'en' ? 'text-indigo-slate' : 'text-indigo-slate/45'}>EN</span>
            <span className="text-indigo-slate/25">/</span>
            <span className={lang === 'hi' ? 'text-royal-terracotta' : 'text-indigo-slate/50'}>
              हिंदी
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-indigo-slate/10 bg-white/80 px-3 py-1.5 text-xs xl:inline-flex">
                <span className="max-w-[120px] truncate font-semibold text-indigo-slate">
                  {user.name}
                </span>
                <span className="rounded-full bg-royal-terracotta/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-royal-terracotta">
                  {getRoleLabel(user.role)}
                </span>
              </div>

              <Link
                to={getRoleHomePath(user.role)}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-slate px-4 py-2 text-xs font-semibold text-heritage-ivory shadow-md shadow-indigo-slate/15 transition hover:bg-indigo-slate-soft"
              >
                {lang === 'hi' ? 'वर्कस्पेस खोलें' : 'Open Workspace'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title={lang === 'hi' ? 'लॉग आउट' : 'Logout'}
                aria-label="Logout"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-indigo-slate/15 bg-white/85 text-indigo-slate/75 transition hover:border-rose-500/35 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full border border-indigo-slate/15 bg-white/80 px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:border-indigo-slate/30 hover:bg-white"
              >
                {lang === 'hi' ? 'साइन इन' : 'Sign In'}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold px-4.5 py-2 text-xs font-bold text-white shadow-lg shadow-royal-terracotta/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                {lang === 'hi' ? 'प्लेटफ़ॉर्म से जुड़ें' : 'Join Platform'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          {canInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              aria-label="Install App"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-trust/30 bg-emerald-trust/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-trust"
            >
              <Download className="h-3 w-3" />
              Install
            </button>
          )}
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-slate/15 bg-white/85 px-2.5 py-1.5 text-[11px] font-bold text-indigo-slate"
          >
            <Languages className="h-3 w-3 text-royal-terracotta" />
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-indigo-slate/15 bg-white/85 text-indigo-slate"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-indigo-slate/10 bg-heritage-ivory/98 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
              {NAV_ITEMS.map((item) =>
                item.isRoute ? (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-indigo-slate transition hover:bg-warm-sand"
                  >
                    {lang === 'hi' ? item.hi : item.en}
                  </Link>
                ) : (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleAnchorClick(item.href)}
                    className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-indigo-slate transition hover:bg-warm-sand"
                  >
                    {lang === 'hi' ? item.hi : item.en}
                  </button>
                ),
              )}

              <div className="my-2 h-px bg-indigo-slate/10" />

              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between rounded-2xl bg-white/85 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-indigo-slate">{user.name}</span>
                    <span className="rounded-full bg-royal-terracotta/12 px-2 py-0.5 text-[10px] font-bold uppercase text-royal-terracotta">
                      {getRoleLabel(user.role)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={getRoleHomePath(user.role)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-indigo-slate py-2.5 text-xs font-semibold text-heritage-ivory"
                    >
                      {lang === 'hi' ? 'वर्कस्पेस खोलें' : 'Open Workspace'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-indigo-slate/15 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'लॉग आउट' : 'Logout'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    className="rounded-full border border-indigo-slate/15 bg-white py-2.5 text-center text-xs font-semibold text-indigo-slate"
                  >
                    {lang === 'hi' ? 'साइन इन' : 'Sign In'}
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-gradient-to-r from-royal-terracotta to-ochre-gold py-2.5 text-center text-xs font-bold text-white shadow-md"
                  >
                    {lang === 'hi' ? 'प्लेटफ़ॉर्म से जुड़ें' : 'Join Platform'}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

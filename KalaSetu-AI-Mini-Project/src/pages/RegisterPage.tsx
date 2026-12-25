import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Palette,
  UserPlus,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useRegisterMutation } from '@/store/api/authApi';
import {
  getRoleHomePath,
  INDIAN_STATES,
  PREFERRED_LANGUAGES,
  type PublicSignupRole,
} from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';
import { getSafeRedirectPath } from '@/utils/format';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialRole: PublicSignupRole =
    searchParams.get('role')?.toUpperCase() === 'BUYER' ? 'BUYER' : 'ARTISAN';

  const [role, setRole] = useState<PublicSignupRole>(initialRole);

  useEffect(() => {
    const param = searchParams.get('role')?.toUpperCase();
    if (param === 'BUYER' || param === 'ARTISAN') {
      setRole(param);
    }
  }, [searchParams]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState('hi-IN');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [craftCluster, setCraftCluster] = useState('');
  const [mosjeBeneficiaryId, setMosjeBeneficiaryId] = useState('');
  const [organizationName, setOrganizationName] = useState('');

  const [register, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      const result = await register({
        role,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
        preferredLanguage,
        state: state || undefined,
        district: district.trim() || undefined,
        craftCluster: role === 'ARTISAN' ? craftCluster.trim() || undefined : undefined,
        mosjeBeneficiaryId:
          role === 'ARTISAN' ? mosjeBeneficiaryId.trim() || undefined : undefined,
        organizationName: role === 'BUYER' ? organizationName.trim() || undefined : undefined,
      }).unwrap();

      toast.success('Account created successfully', {
        description: `Welcome to KalaSetu AI, ${result.user.name}.`,
      });
      const stateFrom = (location.state as { from?: string } | null)?.from;
      const queryRedirect = searchParams.get('redirect');
      const safeRedirect = getSafeRedirectPath(stateFrom || queryRedirect);
      navigate(safeRedirect ?? getRoleHomePath(result.user.role), { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Registration failed'));
    }
  };

  return (
    <div className="heritage-mesh relative flex min-h-screen items-center justify-center px-5 py-10">
      <div className="loom-grid-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-indigo-slate/10 bg-white/88 p-7 shadow-2xl shadow-indigo-slate/15 backdrop-blur-xl sm:p-10"
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-slate/65 transition hover:text-indigo-slate"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link to="/" aria-label="KalaSetu AI Home">
            <BrandLogo variant="dark" size="sm" />
          </Link>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-indigo-slate">
            Create Your Account
          </h1>
          <p className="mt-1 text-xs text-indigo-slate/65 sm:text-sm">
            Choose how you want to participate in India&apos;s verified craft network.
          </p>
        </div>

        {/* Role Switcher — strictly ARTISAN | BUYER */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setRole('ARTISAN')}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition ${
              role === 'ARTISAN'
                ? 'border-royal-terracotta bg-royal-terracotta/8 ring-2 ring-royal-terracotta/20'
                : 'border-indigo-slate/12 bg-white hover:border-indigo-slate/25'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                role === 'ARTISAN'
                  ? 'bg-royal-terracotta text-white'
                  : 'bg-indigo-slate/8 text-indigo-slate/70'
              }`}
            >
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-indigo-slate">Artisan / Weaver</p>
              <p className="mt-0.5 text-[11px] leading-snug text-indigo-slate/60">
                List handcrafted goods, receive fair price guidance &amp; buyer RFQs.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole('BUYER')}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition ${
              role === 'BUYER'
                ? 'border-ochre-gold bg-ochre-gold/10 ring-2 ring-ochre-gold/25'
                : 'border-indigo-slate/12 bg-white hover:border-indigo-slate/25'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                role === 'BUYER'
                  ? 'bg-ochre-gold text-white'
                  : 'bg-indigo-slate/8 text-indigo-slate/70'
              }`}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-indigo-slate">B2B Buyer / Exporter</p>
              <p className="mt-0.5 text-[11px] leading-snug text-indigo-slate/60">
                Discover verified clusters, compare MOQs &amp; submit bulk quotes.
              </p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                placeholder="e.g. Lakshmi Devi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Phone Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-email"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Email Address (optional)
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Password (min 8 chars) *
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 pr-10 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-indigo-slate/45 hover:text-indigo-slate"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="reg-lang"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Preferred Language
              </label>
              <select
                id="reg-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              >
                {PREFERRED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-state"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                State / UT
              </label>
              <select
                id="reg-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-district"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                District / City
              </label>
              <input
                id="reg-district"
                type="text"
                placeholder="e.g. Bagalkot"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>
          </div>

          {role === 'ARTISAN' ? (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-royal-terracotta/15 bg-royal-terracotta/5 p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-cluster"
                  className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                >
                  Craft Cluster / Specialty
                </label>
                <input
                  id="reg-cluster"
                  type="text"
                  placeholder="e.g. Ilkal Handloom Cluster"
                  value={craftCluster}
                  onChange={(e) => setCraftCluster(e.target.value)}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-mosje"
                  className="mb-1 block text-xs font-semibold text-indigo-slate/80"
                >
                  MoSJE Beneficiary ID (optional)
                </label>
                <input
                  id="reg-mosje"
                  type="text"
                  placeholder="e.g. MOSJE-KA-..."
                  value={mosjeBeneficiaryId}
                  onChange={(e) => setMosjeBeneficiaryId(e.target.value)}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-ochre-gold/20 bg-ochre-gold/5 p-4">
              <label
                htmlFor="reg-org"
                className="mb-1 block text-xs font-semibold text-indigo-slate/80"
              >
                Organization / Company Name
              </label>
              <input
                id="reg-org"
                type="text"
                placeholder="e.g. Heritage Retail Exports Pvt. Ltd."
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm text-indigo-slate outline-none transition focus:border-ochre-gold focus:ring-2 focus:ring-ochre-gold/20"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-indigo-slate px-6 py-3 text-sm font-semibold text-heritage-ivory shadow-lg shadow-indigo-slate/20 transition hover:bg-indigo-slate-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {isLoading
              ? 'Creating Account…'
              : role === 'ARTISAN'
                ? 'Register as Artisan'
                : 'Register as B2B Buyer'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-indigo-slate/65">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-royal-terracotta underline-offset-2 hover:underline"
          >
            Sign in here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

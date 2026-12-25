import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useLoginMutation } from '@/store/api/authApi';
import { getRoleHomePath } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';
import { getSafeRedirectPath } from '@/utils/format';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const result = await login({ identifier: identifier.trim(), password }).unwrap();
      toast.success(`Welcome back, ${result.user.name}`);
      const stateFrom = (location.state as { from?: string } | null)?.from;
      const queryRedirect = searchParams.get('redirect');
      const safeRedirect = getSafeRedirectPath(stateFrom || queryRedirect);
      navigate(safeRedirect ?? getRoleHomePath(result.user.role), { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Sign in failed'));
    }
  };

  return (
    <div className="heritage-mesh relative flex min-h-screen items-center justify-center px-5 py-10">
      <div className="loom-grid-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-indigo-slate/10 bg-white/85 shadow-2xl shadow-indigo-slate/15 backdrop-blur-xl md:grid-cols-12"
      >
        {/* Left Heritage Story Panel */}
        <div className="heritage-mesh-dark relative flex flex-col justify-between p-8 text-heritage-ivory md:col-span-5 md:p-10">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-heritage-ivory/75 transition hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>

            <div className="mt-8">
              <BrandLogo variant="light" showSubtitle subtitle="MoSJE Heritage Initiative" />
            </div>

            <h1 className="mt-7 font-display text-3xl font-semibold leading-tight">
              Every craft carries a{' '}
              <span className="bg-gradient-to-r from-amber-200 to-orange-300 bg-clip-text italic text-transparent">
                living heritage.
              </span>
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-heritage-ivory/75 sm:text-sm">
              Sign in with your registered phone number or email to manage your craft studio or
              source verified handmade collections directly from artisan clusters.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-white/12 bg-white/8 p-4 text-xs text-heritage-ivory/80">
            <p className="font-semibold text-amber-200">Trusted Craft Network</p>
            <p className="mt-1 leading-relaxed text-heritage-ivory/70">
              Handloom, Bidriware, Terracotta, Bamboo, Chikankari, Dhokra, Wood Carving, and Folk
              Art clusters across India.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10 md:col-span-7">
          <div>
            <h2 className="font-display text-2xl font-bold text-indigo-slate sm:text-3xl">
              Sign In
            </h2>
            <p className="mt-1 text-xs text-indigo-slate/65 sm:text-sm">
              For registered Artisans and B2B Buyers
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
              >
                Phone Number or Email
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                autoComplete="username"
                placeholder="e.g. 9876543210 or name@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-4 py-3 text-sm text-indigo-slate outline-none transition placeholder:text-indigo-slate/35 focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-indigo-slate/15 bg-white px-4 py-3 pr-11 text-sm text-indigo-slate outline-none transition placeholder:text-indigo-slate/35 focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-indigo-slate/45 hover:text-indigo-slate"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-royal-terracotta px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-royal-terracotta/25 transition hover:bg-royal-terracotta-deep active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {isLoading ? 'Signing In…' : 'Sign In to Workspace'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-indigo-slate/65">
            New to KalaSetu AI?{' '}
            <Link
              to="/register"
              className="font-semibold text-royal-terracotta underline-offset-2 hover:underline"
            >
              Create an Artisan or Buyer account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

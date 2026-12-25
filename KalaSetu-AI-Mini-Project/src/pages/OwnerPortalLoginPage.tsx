import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useLoginMutation } from '@/store/api/authApi';
import { getRoleHomePath } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';

export default function OwnerPortalLoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const result = await login({ identifier: identifier.trim(), password }).unwrap();
      if (result.user.role === 'SUPERADMIN' || result.user.role === 'ADMIN') {
        toast.success(`Authenticated as ${result.user.name}`);
      } else {
        toast.info('Signed in — redirecting to your workspace');
      }
      navigate(getRoleHomePath(result.user.role), { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Authentication failed'));
    }
  };

  return (
    <div className="obsidian-mesh relative flex min-h-screen items-center justify-center px-5 py-12 text-heritage-ivory">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-amber-400/20 bg-slate-900/75 p-8 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:p-9"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-700/25 text-amber-300 ring-1 ring-amber-400/40 shadow-lg shadow-amber-900/25">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">
            <Lock className="h-3 w-3" />
            Restricted Access
          </span>

          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heritage-ivory sm:text-[1.75rem]">
            Owner &amp; Governance Portal
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Authorized access for KalaSetu AI Platform Owner and MoSJE Nodal Officers only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="owner-identifier"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Email or Phone
            </label>
            <input
              id="owner-identifier"
              type="text"
              required
              autoComplete="username"
              placeholder="Enter authorized email or phone"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 px-4 py-3 text-sm text-heritage-ivory outline-none transition placeholder:text-slate-500 focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="owner-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 px-4 py-3 pr-11 text-sm text-heritage-ivory outline-none transition placeholder:text-slate-500 focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-amber-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-ochre-gold px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-900/35 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {isLoading ? 'Verifying Credentials…' : 'Authenticate'}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-slate-500">
          Protected with rotating HttpOnly refresh tokens &amp; role-based access control.
        </p>
      </motion.div>
    </div>
  );
}

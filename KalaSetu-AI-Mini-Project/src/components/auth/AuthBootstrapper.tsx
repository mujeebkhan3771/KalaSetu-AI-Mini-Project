import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { useRefreshMutation } from '@/store/api/authApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCredentials } from '@/store/slices/authSlice';

let bootstrapStarted = false;

export function AuthBootstrapper({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const isHydrated = useAppSelector((state) => state.auth.isHydrated);
  const [triggerRefresh] = useRefreshMutation();

  useEffect(() => {
    if (isHydrated || bootstrapStarted) return;
    bootstrapStarted = true;
    void triggerRefresh()
      .unwrap()
      .catch(() => {
        dispatch(clearCredentials());
      });
  }, [dispatch, isHydrated, triggerRefresh]);

  if (!isHydrated) {
    return (
      <div className="heritage-mesh flex min-h-screen items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="glass-card flex flex-col items-center gap-4 rounded-3xl px-10 py-9 text-center"
        >
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-slate text-ochre-gold-soft shadow-lg shadow-indigo-slate/20 ring-1 ring-ochre-gold/40">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <p className="font-display text-xl font-bold text-indigo-slate">KalaSetu AI</p>
            <p className="mt-1 text-xs font-medium text-indigo-slate/60">
              Restoring your secure session…
            </p>
          </div>
          <div className="h-1 w-32 overflow-hidden rounded-full bg-indigo-slate/10">
            <motion.div
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-royal-terracotta via-ochre-gold to-emerald-trust"
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}

import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/common/Modal';
import { useResetSuperadminUserPasswordMutation } from '@/store/api/superadminApi';
import type { AuthUser } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';

interface ResetPasswordModalProps {
  user: AuthUser | null;
  onClose: () => void;
}

export function ResetPasswordModal({ user, onClose }: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState('');
  const [mustChangePassword, setMustChangePassword] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [resetPassword, { isLoading }] = useResetSuperadminUserPasswordMutation();

  useEffect(() => {
    if (!user) return;
    setNewPassword('');
    setMustChangePassword(true);
    setShowPassword(false);
  }, [user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      await resetPassword({
        id: user.id,
        newPassword,
        mustChangePassword,
      }).unwrap();
      toast.success(`Password reset for ${user.name}`, {
        description: 'All active refresh sessions have been revoked.',
      });
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to reset password'));
    }
  };

  return (
    <Modal
      open={Boolean(user)}
      onClose={() => !isLoading && onClose()}
      title="Force Reset Password"
      subtitle={
        user
          ? `Set a new password for ${user.name} (${user.phone}). Active sessions will be revoked immediately.`
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-new-pw"
            className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
          >
            New Password (min 8 chars) *
          </label>
          <div className="relative">
            <input
              id="reset-new-pw"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter temporary or permanent password"
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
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

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-ochre-gold/25 bg-amber-50/70 px-3.5 py-2.5 text-xs font-medium text-amber-950">
          <input
            type="checkbox"
            checked={mustChangePassword}
            onChange={(e) => setMustChangePassword(e.target.checked)}
            className="h-4 w-4 rounded accent-ochre-gold"
          />
          Require password change on next login
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:bg-indigo-slate/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-royal-terracotta px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-royal-terracotta-deep disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <KeyRound className="h-3.5 w-3.5" />
            )}
            {isLoading ? 'Resetting…' : 'Reset Password'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

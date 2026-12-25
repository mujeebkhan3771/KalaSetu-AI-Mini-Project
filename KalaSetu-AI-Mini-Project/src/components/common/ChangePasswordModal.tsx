import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { useChangePasswordMutation } from '@/store/api/authApi';
import { getApiErrorMessage } from '@/utils/errors';
import { Modal } from './Modal';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ open, onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrent(false);
    setShowNew(false);
  };

  const handleClose = () => {
    if (isLoading) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }

    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      toast.success('Password updated successfully', {
        description: 'Your session token has been rotated.',
      });
      resetForm();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update password'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Change Password"
      subtitle="Verify your current password and choose a strong new password (8+ characters)."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="cp-current"
            className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
          >
            Current Password
          </label>
          <div className="relative">
            <input
              id="cp-current"
              type={showCurrent ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 pr-10 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-indigo-slate/50 hover:text-indigo-slate"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="cp-new"
            className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="cp-new"
              type={showNew ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 pr-10 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-indigo-slate/50 hover:text-indigo-slate"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="cp-confirm"
            className="mb-1.5 block text-xs font-semibold text-indigo-slate/80"
          >
            Confirm New Password
          </label>
          <input
            id="cp-confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2.5 text-sm text-indigo-slate outline-none transition focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:bg-indigo-slate/5 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-5 py-2 text-xs font-semibold text-heritage-ivory shadow-sm transition hover:bg-indigo-slate-soft disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <KeyRound className="h-3.5 w-3.5" />
            )}
            {isLoading ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

import { Eye, EyeOff, Loader2, Save, UserPlus } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/common/Modal';
import {
  useCreateSuperadminUserMutation,
  useUpdateSuperadminUserMutation,
} from '@/store/api/superadminApi';
import {
  type AuthUser,
  INDIAN_STATES,
  PREFERRED_LANGUAGES,
  type SuperadminCreatableRole,
} from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';

interface AccountFormModalProps {
  open: boolean;
  onClose: () => void;
  editingUser: AuthUser | null;
  currentUserId: string;
}

export function AccountFormModal({
  open,
  onClose,
  editingUser,
  currentUserId,
}: AccountFormModalProps) {
  const isEditing = Boolean(editingUser);
  const isSelfOrSuperadmin =
    editingUser?.id === currentUserId || editingUser?.role === 'SUPERADMIN';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<SuperadminCreatableRole>('ARTISAN');
  const [preferredLanguage, setPreferredLanguage] = useState('hi-IN');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [craftCluster, setCraftCluster] = useState('');
  const [mosjeBeneficiaryId, setMosjeBeneficiaryId] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [isVerified, setIsVerified] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(false);

  const [createUser, { isLoading: isCreating }] = useCreateSuperadminUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateSuperadminUserMutation();
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (!open) return;
    if (editingUser) {
      setName(editingUser.name);
      setPhone(editingUser.phone);
      setEmail(editingUser.email ?? '');
      setPassword('');
      setShowPassword(false);
      setRole(editingUser.role === 'SUPERADMIN' ? 'ADMIN' : editingUser.role);
      setPreferredLanguage(editingUser.preferredLanguage || 'hi-IN');
      setState(editingUser.state ?? '');
      setDistrict(editingUser.district ?? '');
      setCraftCluster(editingUser.craftCluster ?? '');
      setMosjeBeneficiaryId(editingUser.mosjeBeneficiaryId ?? '');
      setOrganizationName(editingUser.organizationName ?? '');
      setIsVerified(editingUser.isVerified);
      setIsActive(editingUser.isActive);
      setMustChangePassword(editingUser.mustChangePassword);
      setSendWelcomeEmail(false);
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setRole('ARTISAN');
      setPreferredLanguage('hi-IN');
      setState('');
      setDistrict('');
      setCraftCluster('');
      setMosjeBeneficiaryId('');
      setOrganizationName('');
      setIsVerified(true);
      setIsActive(true);
      setMustChangePassword(false);
      setSendWelcomeEmail(false);
    }
  }, [open, editingUser]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      if (isEditing && editingUser) {
        await updateUser({
          id: editingUser.id,
          body: {
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            ...(isSelfOrSuperadmin ? {} : { role }),
            preferredLanguage,
            state,
            district: district.trim(),
            craftCluster: craftCluster.trim(),
            mosjeBeneficiaryId: mosjeBeneficiaryId.trim(),
            organizationName: organizationName.trim(),
            isVerified,
            ...(isSelfOrSuperadmin ? {} : { isActive }),
            mustChangePassword,
          },
        }).unwrap();
        toast.success(`Updated ${name.trim()}`);
      } else {
        if (password.length < 8) {
          toast.error('Password must be at least 8 characters');
          return;
        }
        const res = await createUser({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          password,
          role,
          preferredLanguage,
          state: state || undefined,
          district: district.trim() || undefined,
          craftCluster: craftCluster.trim() || undefined,
          mosjeBeneficiaryId: mosjeBeneficiaryId.trim() || undefined,
          organizationName: organizationName.trim() || undefined,
          isVerified,
          isActive,
          mustChangePassword,
          sendWelcomeEmail: Boolean(sendWelcomeEmail && email.trim()),
        }).unwrap();
        toast.success(`Created ${res.user.role} account for ${res.user.name}`, {
          description: res.welcomeEmailQueued ? 'Welcome email queued via SMTP.' : undefined,
        });
      }
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save account'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title={isEditing ? 'Edit Account' : 'Create New Account'}
      subtitle={
        isEditing
          ? `Updating profile and permissions for ${editingUser?.name}.`
          : 'Provision an Artisan, B2B Buyer, or MoSJE Admin account directly.'
      }
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="acc-name" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Full Name *
            </label>
            <input
              id="acc-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>

          <div>
            <label htmlFor="acc-role" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Role *
            </label>
            {isSelfOrSuperadmin ? (
              <input
                id="acc-role"
                type="text"
                disabled
                value="SUPERADMIN (Protected)"
                className="w-full rounded-xl border border-amber-400/30 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 opacity-85"
              />
            ) : (
              <select
                id="acc-role"
                value={role}
                onChange={(e) => setRole(e.target.value as SuperadminCreatableRole)}
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
              >
                <option value="ARTISAN">Artisan / Weaver</option>
                <option value="BUYER">B2B Buyer / Exporter</option>
                <option value="ADMIN">MoSJE Nodal Officer (Admin)</option>
              </select>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="acc-phone" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Phone Number *
            </label>
            <input
              id="acc-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>

          <div>
            <label htmlFor="acc-email" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Email Address (optional)
            </label>
            <input
              id="acc-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
        </div>

        {!isEditing && (
          <div>
            <label
              htmlFor="acc-password"
              className="mb-1 block text-xs font-semibold text-indigo-slate/80"
            >
              Initial Password (min 8 chars) *
            </label>
            <div className="relative">
              <input
                id="acc-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Assign a temporary password"
                className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 pr-10 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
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
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div>
            <label htmlFor="acc-lang" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Language
            </label>
            <select
              id="acc-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            >
              {PREFERRED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="acc-state" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              State / UT
            </label>
            <select
              id="acc-state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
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
              htmlFor="acc-district"
              className="mb-1 block text-xs font-semibold text-indigo-slate/80"
            >
              District / City
            </label>
            <input
              id="acc-district"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="acc-cluster"
              className="mb-1 block text-xs font-semibold text-indigo-slate/80"
            >
              Craft Cluster
            </label>
            <input
              id="acc-cluster"
              type="text"
              value={craftCluster}
              onChange={(e) => setCraftCluster(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>

          <div>
            <label htmlFor="acc-mosje" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              MoSJE Beneficiary ID
            </label>
            <input
              id="acc-mosje"
              type="text"
              value={mosjeBeneficiaryId}
              onChange={(e) => setMosjeBeneficiaryId(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>

          <div>
            <label htmlFor="acc-org" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Organization
            </label>
            <input
              id="acc-org"
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-indigo-slate/10 bg-white/75 p-4 text-xs sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-indigo-slate">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-trust"
            />
            Verified account
          </label>

          <label
            className={`flex items-center gap-2 font-medium text-indigo-slate ${
              isSelfOrSuperadmin ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              checked={isActive}
              disabled={isSelfOrSuperadmin}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-trust"
            />
            Active (can sign in)
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-medium text-indigo-slate">
            <input
              type="checkbox"
              checked={mustChangePassword}
              onChange={(e) => setMustChangePassword(e.target.checked)}
              className="h-4 w-4 rounded accent-ochre-gold"
            />
            Require password change on next login
          </label>

          {!isEditing && (
            <label
              className={`flex items-center gap-2 font-medium text-indigo-slate ${
                email.trim() ? 'cursor-pointer' : 'cursor-not-allowed opacity-55'
              }`}
            >
              <input
                type="checkbox"
                checked={sendWelcomeEmail}
                disabled={!email.trim()}
                onChange={(e) => setSendWelcomeEmail(e.target.checked)}
                className="h-4 w-4 rounded accent-royal-terracotta"
              />
              Send welcome email via SMTP
            </label>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:bg-indigo-slate/5 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-5 py-2 text-xs font-semibold text-heritage-ivory shadow-sm transition hover:bg-indigo-slate-soft disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isEditing ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            {isSaving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Account'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

import { Loader2, Plus, Save } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/common/Modal';
import {
  useCreateSuperadminBenchmarkMutation,
  useUpdateSuperadminBenchmarkMutation,
} from '@/store/api/superadminApi';
import type { CraftBenchmark } from '@/types/auth';
import { getApiErrorMessage } from '@/utils/errors';

interface BenchmarkFormModalProps {
  open: boolean;
  onClose: () => void;
  editingBenchmark: CraftBenchmark | null;
}

export function BenchmarkFormModal({ open, onClose, editingBenchmark }: BenchmarkFormModalProps) {
  const isEditing = Boolean(editingBenchmark);

  const [craftCategory, setCraftCategory] = useState('');
  const [typicalRegion, setTypicalRegion] = useState('');
  const [avgRetailMinInr, setAvgRetailMinInr] = useState('500');
  const [avgRetailMaxInr, setAvgRetailMaxInr] = useState('5000');
  const [avgB2bMinInr, setAvgB2bMinInr] = useState('320');
  const [avgB2bMaxInr, setAvgB2bMaxInr] = useState('3200');
  const [skilledHourlyRateInr, setSkilledHourlyRateInr] = useState('150');
  const [marketNotes, setMarketNotes] = useState('');

  const [createBenchmark, { isLoading: isCreating }] = useCreateSuperadminBenchmarkMutation();
  const [updateBenchmark, { isLoading: isUpdating }] = useUpdateSuperadminBenchmarkMutation();
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (!open) return;
    if (editingBenchmark) {
      setCraftCategory(editingBenchmark.craftCategory);
      setTypicalRegion(editingBenchmark.typicalRegion);
      setAvgRetailMinInr(String(editingBenchmark.avgRetailMinInr));
      setAvgRetailMaxInr(String(editingBenchmark.avgRetailMaxInr));
      setAvgB2bMinInr(String(editingBenchmark.avgB2bMinInr));
      setAvgB2bMaxInr(String(editingBenchmark.avgB2bMaxInr));
      setSkilledHourlyRateInr(String(editingBenchmark.skilledHourlyRateInr));
      setMarketNotes(editingBenchmark.marketNotes ?? '');
    } else {
      setCraftCategory('');
      setTypicalRegion('');
      setAvgRetailMinInr('500');
      setAvgRetailMaxInr('5000');
      setAvgB2bMinInr('320');
      setAvgB2bMaxInr('3200');
      setSkilledHourlyRateInr('150');
      setMarketNotes('');
    }
  }, [open, editingBenchmark]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      craftCategory: craftCategory.trim(),
      typicalRegion: typicalRegion.trim(),
      avgRetailMinInr: Number(avgRetailMinInr),
      avgRetailMaxInr: Number(avgRetailMaxInr),
      avgB2bMinInr: Number(avgB2bMinInr),
      avgB2bMaxInr: Number(avgB2bMaxInr),
      skilledHourlyRateInr: Number(skilledHourlyRateInr),
      marketNotes: marketNotes.trim(),
    };

    if (payload.avgRetailMaxInr < payload.avgRetailMinInr) {
      toast.error('Retail max must be greater than or equal to retail min');
      return;
    }
    if (payload.avgB2bMaxInr < payload.avgB2bMinInr) {
      toast.error('B2B max must be greater than or equal to B2B min');
      return;
    }

    try {
      if (isEditing && editingBenchmark) {
        await updateBenchmark({ id: editingBenchmark.id, body: payload }).unwrap();
        toast.success(`Updated ${payload.craftCategory}`);
      } else {
        await createBenchmark(payload).unwrap();
        toast.success(`Added ${payload.craftCategory}`);
      }
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save benchmark'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title={isEditing ? 'Edit Craft Benchmark' : 'Add Craft Pricing Benchmark'}
      subtitle="Reference INR pricing ranges and fair skilled hourly wages used for pricing intelligence."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="bm-cat" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
            Craft Category *
          </label>
          <input
            id="bm-cat"
            type="text"
            required
            placeholder="e.g. Blue Pottery"
            value={craftCategory}
            onChange={(e) => setCraftCategory(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div>
          <label htmlFor="bm-region" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
            Typical Region *
          </label>
          <input
            id="bm-region"
            type="text"
            required
            placeholder="e.g. Jaipur (Rajasthan)"
            value={typicalRegion}
            onChange={(e) => setTypicalRegion(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="bm-rmin" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Retail Min (INR) *
            </label>
            <input
              id="bm-rmin"
              type="number"
              min={0}
              required
              value={avgRetailMinInr}
              onChange={(e) => setAvgRetailMinInr(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
          <div>
            <label htmlFor="bm-rmax" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              Retail Max (INR) *
            </label>
            <input
              id="bm-rmax"
              type="number"
              min={0}
              required
              value={avgRetailMaxInr}
              onChange={(e) => setAvgRetailMaxInr(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
          <div>
            <label htmlFor="bm-bmin" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              B2B Min (INR) *
            </label>
            <input
              id="bm-bmin"
              type="number"
              min={0}
              required
              value={avgB2bMinInr}
              onChange={(e) => setAvgB2bMinInr(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
          <div>
            <label htmlFor="bm-bmax" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
              B2B Max (INR) *
            </label>
            <input
              id="bm-bmax"
              type="number"
              min={0}
              required
              value={avgB2bMaxInr}
              onChange={(e) => setAvgB2bMaxInr(e.target.value)}
              className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bm-hour" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
            Skilled Hourly Rate (INR) *
          </label>
          <input
            id="bm-hour"
            type="number"
            min={0}
            required
            value={skilledHourlyRateInr}
            onChange={(e) => setSkilledHourlyRateInr(e.target.value)}
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div>
          <label htmlFor="bm-notes" className="mb-1 block text-xs font-semibold text-indigo-slate/80">
            Market Notes
          </label>
          <textarea
            id="bm-notes"
            rows={3}
            maxLength={600}
            value={marketNotes}
            onChange={(e) => setMarketNotes(e.target.value)}
            placeholder="GI-tag considerations, packaging guidance, seasonal B2B demand…"
            className="w-full rounded-xl border border-indigo-slate/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-royal-terracotta focus:ring-2 focus:ring-royal-terracotta/20"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:bg-indigo-slate/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-indigo-slate px-5 py-2 text-xs font-semibold text-heritage-ivory shadow-sm transition hover:bg-indigo-slate-soft disabled:opacity-70"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isEditing ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {isSaving ? 'Saving…' : isEditing ? 'Save Benchmark' : 'Create Benchmark'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

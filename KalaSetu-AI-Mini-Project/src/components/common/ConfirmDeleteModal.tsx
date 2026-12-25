import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { Modal } from '@/components/common/Modal';

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  title,
  description,
  confirmLabel = 'Delete Permanently',
  isLoading,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal open={open} onClose={() => !isLoading && onCancel()} title={title}>
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-rose-600/20 bg-rose-50/90 p-4 text-xs leading-relaxed text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <p>{description}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer rounded-full border border-indigo-slate/15 bg-white px-4 py-2 text-xs font-semibold text-indigo-slate transition hover:bg-indigo-slate/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-700 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-800 disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            {isLoading ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

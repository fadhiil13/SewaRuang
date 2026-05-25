import { useState } from 'react';
import { Loader2, X } from 'lucide-react';

interface RejectDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
}

export function RejectDialog({ open, onClose, onConfirm, isPending }: RejectDialogProps) {
  const [reason, setReason] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600">
          <X size={20} />
        </button>
        <h3 className="font-semibold text-stone-800">Tolak Booking?</h3>
        <p className="mt-1 text-sm text-stone-500 mb-4">
          Berikan alasan penolakan untuk dikirimkan kepada user.
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Alasan penolakan..."
          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 px-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 resize-none"
          rows={4}
        />
        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
          >
            Batal
          </button>
          <button
            onClick={() => onConfirm(reason || 'Space tidak tersedia')}
            disabled={isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Tolak
          </button>
        </div>
      </div>
    </div>
  );
}

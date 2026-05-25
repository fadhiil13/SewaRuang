import { Booking } from '@/types';
import { formatDate, formatIDR, PLAN_LABEL } from '@/lib/utils';
import StatusBadge from '@/components/common/StatusBadge';
import { X, CheckCircle, XCircle } from 'lucide-react';

interface BookingDetailModalProps {
  booking: Booking | null;
  onClose: () => void;
  onConfirm?: (id: string) => void;
  onReject?: (id: string) => void;
}

export function BookingDetailModal({ booking, onClose, onConfirm, onReject }: BookingDetailModalProps) {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="text-lg font-bold text-stone-800">Detail Booking</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-600">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-stone-500">No. Booking</p>
              <p className="font-mono text-lg font-semibold text-stone-800">#{booking.bookingNumber}</p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-stone-400 mb-1">User</p>
              <p className="text-sm font-medium text-stone-800">{booking.user?.name}</p>
              <p className="text-xs text-stone-500">{booking.user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400 mb-1">Space</p>
              <p className="text-sm font-medium text-stone-800">{booking.workspace?.name}</p>
              <p className="text-xs text-stone-500">{booking.workspace?.city}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl bg-stone-50 p-4 border border-stone-100">
             <div>
               <p className="text-xs text-stone-400 mb-1">Tanggal Mulai</p>
               <p className="text-sm font-semibold text-stone-800">{formatDate(booking.startDate)}</p>
             </div>
             <div>
               <p className="text-xs text-stone-400 mb-1">Tanggal Berakhir</p>
               <p className="text-sm font-semibold text-stone-800">{formatDate(booking.endDate)}</p>
             </div>
             <div>
               <p className="text-xs text-stone-400 mb-1">Paket</p>
               <p className="text-sm font-semibold text-stone-800">{PLAN_LABEL[booking.plan] ?? booking.plan}</p>
             </div>
             <div>
               <p className="text-xs text-stone-400 mb-1">Total Pembayaran</p>
               <p className="text-sm font-bold text-amber-600">{formatIDR(booking.totalPrice)}</p>
             </div>
          </div>

        </div>
        {booking.status === 'pending' && onConfirm && onReject && (
          <div className="border-t border-stone-200 p-4 bg-stone-50 flex gap-3">
            <button
              onClick={() => onReject(booking.id)}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              <XCircle size={16} />
              Tolak Booking
            </button>
            <button
              onClick={() => onConfirm(booking.id)}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              <CheckCircle size={16} />
              Konfirmasi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

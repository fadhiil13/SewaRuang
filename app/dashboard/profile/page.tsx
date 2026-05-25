'use client';

// src/app/dashboard/profile/page.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { useBeforeUnload } from '@/hooks/useBeforeUnload';

// Use real AuthStore instead of placeholder
import { useAuthStore } from '@/stores/AuthStore';
import type { User as AuthUser } from '@/types';

// ─── API Response type ────────────────────────────────────────────────────────
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getInitials(name: string) {
  if (!name) return '';
  return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
}

// ─── Zod Schemas ──────────────────────────────────────────────────────────────
const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

const profileSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter').max(80, 'Nama terlalu panjang'),
  phone: z
    .string()
    .regex(phoneRegex, 'Format HP Indonesia tidak valid (contoh: 081234567890)')
    .optional()
    .or(z.literal('')),
  city: z.string().max(80).optional().or(z.literal('')),
  bio: z.string().max(160, 'Bio maksimal 160 karakter').optional().or(z.literal('')),
});
type ProfileForm = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, 'Password minimal 6 karakter'),
    newPassword: z
      .string()
      .min(8, 'Password baru minimal 8 karakter')
      .regex(/[A-Z]/, 'Harus mengandung minimal 1 huruf kapital')
      .regex(/[0-9]/, 'Harus mengandung minimal 1 angka'),
    confirmNewPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((d) => d.newPassword === d.confirmNewPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmNewPassword'],
  });
type PasswordForm = z.infer<typeof passwordSchema>;

// ─── Reusable sub-components ──────────────────────────────────────────────────
interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, required, error, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-500 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    'w-full px-3.5 py-2.5 rounded-xl border text-sm text-gray-900 placeholder-gray-400 transition-all duration-150 focus:outline-none focus:ring-2',
    hasError
      ? 'border-red-300 focus:ring-red-100 bg-red-50'
      : 'border-gray-200 focus:ring-teal-100 focus:border-teal-400 bg-white'
  );
}

function SectionCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden', className)}>
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function SaveButton({ loading, label = 'Simpan Perubahan' }: { loading: boolean; label?: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.98] text-white font-semibold text-sm transition-all disabled:opacity-60 flex items-center gap-2 shadow-sm shadow-teal-100"
    >
      {loading && <SpinnerIcon />}
      {loading ? 'Menyimpan…' : label}
    </button>
  );
}

function SpinnerIcon() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function EyeIcon({ show }: { show: boolean }) {
  return show ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────
function ToggleSwitch({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  id: string;
}) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex w-11 h-6 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500',
        checked ? 'bg-teal-500' : 'bg-gray-200'
      )}
    >
      <span
        className={cn(
          'inline-block w-4 h-4 rounded-full bg-white shadow transition-transform duration-200',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  );
}

// ─── ConfirmDeleteDialog ──────────────────────────────────────────────────────
function ConfirmDeleteDialog({
  open,
  email,
  onClose,
  onConfirm,
  loading,
}: {
  open: boolean;
  email: string;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}) {
  const [inputEmail, setInputEmail] = useState('');
  const canConfirm = inputEmail === email;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 id="delete-dialog-title" className="font-bold text-gray-900">Hapus Akun Permanen</h3>
            <p className="text-xs text-gray-500">Tindakan ini tidak dapat dibatalkan</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          Semua data Anda termasuk riwayat booking dan profil akan <strong>dihapus secara permanen</strong>. Ketik email Anda untuk mengkonfirmasi.
        </p>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Ketik <span className="font-mono text-red-600">{email}</span> untuk konfirmasi
          </label>
          <input
            type="email"
            value={inputEmail}
            onChange={(e) => setInputEmail(e.target.value)}
            placeholder={email}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
          />
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm || loading}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <SpinnerIcon />}
            {loading ? 'Menghapus…' : 'Hapus Akun'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function ProfilePage() {
  const { user, setUser, logout } = useAuthStore();
  const router = useRouter();

  // ── Delete dialog state ───────────────────────────────────────────────────
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // ── Password accordion ────────────────────────────────────────────────────
  const [passwordOpen, setPasswordOpen] = useState(false);

  // ── Notification prefs (UI only) ──────────────────────────────────────────
  const [notifPrefs, setNotifPrefs] = useState({
    bookingConfirm: true,
    reminder: true,
    promo: false,
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.replace('/login');
    }
  }, [mounted, user, router]);

  if (!mounted || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <svg className="w-10 h-10 animate-spin text-teal-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-sm text-gray-500 font-medium">Memuat profil…</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 pt-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Profil</h1>
        <p className="text-sm text-gray-500 mt-1">Kelola informasi akun dan preferensi Anda</p>
      </div>

      {/* Section 1: Avatar */}
      <AvatarSection user={user} onUpdate={setUser} />

      {/* Section 2: Info Pribadi */}
      <ProfileInfoSection user={user} onUpdate={setUser} />

      {/* Section 3: Password */}
      <SectionCard title="Keamanan" subtitle="Ubah password akun Anda">
        <div>
          <button
            type="button"
            onClick={() => setPasswordOpen((v) => !v)}
            aria-expanded={passwordOpen}
            className="w-full flex items-center justify-between py-1 text-left group"
          >
            <span className="text-sm font-semibold text-gray-700 group-hover:text-teal-600 transition-colors">
              Ubah Password
            </span>
            <svg
              className={cn('w-4 h-4 text-gray-400 transition-transform duration-200', passwordOpen && 'rotate-180')}
              fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {passwordOpen && (
            <div className="mt-4 animate-in slide-in-from-top-2 duration-200">
              <PasswordSection user={user} onSuccess={() => { logout(); router.replace('/login'); }} />
            </div>
          )}
        </div>
      </SectionCard>

      {/* Section 4: Notifikasi */}
      <SectionCard title="Preferensi Notifikasi" subtitle="Atur email yang Anda terima dari WorkSpace.id">
        <div className="space-y-4">
          <NotifRow
            id="notif-booking"
            label="Konfirmasi Booking"
            description="Email saat booking berhasil dibuat atau dikonfirmasi"
            checked={notifPrefs.bookingConfirm}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, bookingConfirm: v }))}
          />
          <NotifRow
            id="notif-reminder"
            label="Reminder H-1"
            description="Pengingat 1 hari sebelum waktu booking dimulai"
            checked={notifPrefs.reminder}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, reminder: v }))}
          />
          <NotifRow
            id="notif-promo"
            label="Promo &amp; Penawaran"
            description="Diskon eksklusif dan penawaran spesial workspace baru"
            checked={notifPrefs.promo}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, promo: v }))}
          />
        </div>
      </SectionCard>

      {/* Section 5: Danger Zone */}
      <DangerZone
        user={user}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onDeleted={() => { logout(); router.replace('/'); }}
      />
    </div>
  );
}

// ─── Section 1: Avatar ────────────────────────────────────────────────────────
function AvatarSection({ user, onUpdate }: { user: AuthUser; onUpdate: (u: AuthUser) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(user.avatar ?? null);
  const [uploading, setUploading] = useState(false);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar', { description: 'Maksimal 2 MB' });
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Hanya file gambar yang diperbolehkan');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append('avatar', file);
      // Fallback to /user/:id if standard users/me isn't ready
      const { data: res } = await api.patch<ApiResponse<{ avatar: string }>>(`/user/${user.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (!res || !res.success || !res.data) throw new Error(res?.message || 'Gagal mengunggah foto');
      setPreview(res.data.avatar);
      onUpdate({ ...user, avatar: res.data.avatar });
      toast.success('Foto profil berhasil diperbarui');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Endpoint belum tersedia';
      toast.error('Gagal mengunggah foto', { description: errorMsg });
      setPreview(user.avatar ?? null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    setUploading(true);
    try {
      const { data: res } = await api.patch<ApiResponse<null>>(`/user/${user.id}`, { avatar: null });
      if (!res || !res.success) throw new Error(res?.message || 'Gagal menghapus foto');
      setPreview(null);
      onUpdate({ ...user, avatar: undefined });
      toast.success('Foto profil dihapus');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Endpoint belum tersedia';
      toast.error('Gagal menghapus foto', { description: errorMsg });
    } finally {
      setUploading(false);
    }
  };

  return (
    <SectionCard title="Foto Profil">
      <div className="flex items-center gap-5">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-teal-600 flex items-center justify-center ring-4 ring-white shadow-lg">
            {preview ? (
              <img src={preview} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-extrabold text-white select-none">
                {getInitials(user.name)}
              </span>
            )}
          </div>
          {uploading && (
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
              <SpinnerIcon />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors disabled:opacity-60"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Ganti Foto
          </button>
          {preview && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Hapus Foto
            </button>
          )}
          <p className="text-xs text-gray-400">JPG, PNG, WebP — maks. 2 MB</p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFilePick}
          aria-hidden="true"
        />
      </div>
    </SectionCard>
  );
}

// ─── Section 2: Info Pribadi ──────────────────────────────────────────────────
function ProfileInfoSection({ user, onUpdate }: { user: AuthUser; onUpdate: (u: AuthUser) => void }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty, isSubmitting },
    reset,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? '',
      city: user.city ?? '',
      bio: user.bio ?? '',
    },
  });

  useBeforeUnload(isDirty);

  const bioValue = watch('bio') ?? '';

  const onSubmit = async (values: ProfileForm) => {
    try {
      const { data: res } = await api.patch<ApiResponse<AuthUser>>(`/user/${user.id}`, values);
      if (!res || !res.success || !res.data) throw new Error(res?.message || 'Gagal menyimpan perubahan');
      onUpdate({ ...user, ...res.data });
      reset(values); // clear dirty state
      toast.success('Profil berhasil diperbarui ✓');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Endpoint belum tersedia';
      toast.error('Gagal menyimpan perubahan', { description: errorMsg });
    }
  };

  return (
    <SectionCard
      title="Informasi Pribadi"
      subtitle="Nama dan detail kontak yang ditampilkan di profil Anda"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nama Lengkap" required error={errors.name?.message}>
            <input {...register('name')} type="text" placeholder="Nama lengkap Anda" className={inputCls(!!errors.name)} />
          </Field>

          <Field label="Email" hint="Email tidak dapat diubah">
            <input
              value={user.email}
              readOnly
              type="email"
              className={cn(inputCls(false), 'bg-gray-50 cursor-not-allowed text-gray-400')}
              aria-readonly="true"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nomor Telepon" error={errors.phone?.message}>
            <input {...register('phone')} type="tel" placeholder="081234567890" className={inputCls(!!errors.phone)} />
          </Field>

          <Field label="Kota" error={errors.city?.message}>
            <input {...register('city')} type="text" placeholder="Jakarta, Surabaya, dll." className={inputCls(!!errors.city)} />
          </Field>
        </div>

        <Field label="Tentang Saya" error={errors.bio?.message} hint={`${bioValue.length}/160 karakter`}>
          <textarea
            {...register('bio')}
            rows={3}
            placeholder="Ceritakan sedikit tentang diri Anda…"
            className={cn(inputCls(!!errors.bio), 'resize-none')}
          />
        </Field>

        <div className="flex items-center justify-between pt-1">
          {isDirty && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <span>⚠</span> Ada perubahan yang belum disimpan
            </p>
          )}
          <div className="ml-auto">
            <SaveButton loading={isSubmitting} />
          </div>
        </div>
      </form>
    </SectionCard>
  );
}

// ─── Section 3: Password ──────────────────────────────────────────────────────
function PasswordSection({ user, onSuccess }: { user: AuthUser, onSuccess: () => void }) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onSubmit = async (values: PasswordForm) => {
    try {
      const { data: res } = await api.patch<ApiResponse<null>>(`/user/${user.id}/password`, {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      if (!res || !res.success) throw new Error(res?.message || 'Gagal mengubah password');
      toast.success('Password berhasil diubah. Silakan login kembali.');
      reset();
      setTimeout(onSuccess, 1500);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Endpoint belum tersedia';
      toast.error('Gagal mengubah password', { description: errorMsg });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Password Saat Ini" required error={errors.currentPassword?.message}>
        <div className="relative">
          <input
            {...register('currentPassword')}
            type={showCurrent ? 'text' : 'password'}
            placeholder="••••••••"
            className={cn(inputCls(!!errors.currentPassword), 'pr-10')}
          />
          <button
            type="button"
            onClick={() => setShowCurrent((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={showCurrent ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            <EyeIcon show={showCurrent} />
          </button>
        </div>
      </Field>

      <Field label="Password Baru" required error={errors.newPassword?.message}
        hint="Min. 8 karakter, 1 huruf kapital, 1 angka">
        <div className="relative">
          <input
            {...register('newPassword')}
            type={showNew ? 'text' : 'password'}
            placeholder="Password baru"
            className={cn(inputCls(!!errors.newPassword), 'pr-10')}
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label={showNew ? 'Sembunyikan' : 'Tampilkan'}
          >
            <EyeIcon show={showNew} />
          </button>
        </div>
      </Field>

      <Field label="Konfirmasi Password Baru" required error={errors.confirmNewPassword?.message}>
        <div className="relative">
          <input
            {...register('confirmNewPassword')}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Ulangi password baru"
            className={cn(inputCls(!!errors.confirmNewPassword), 'pr-10')}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label={showConfirm ? 'Sembunyikan' : 'Tampilkan'}
          >
            <EyeIcon show={showConfirm} />
          </button>
        </div>
      </Field>

      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700 flex items-start gap-2">
        <span className="flex-shrink-0 mt-0.5">⚠️</span>
        <span>Setelah mengubah password, Anda akan otomatis logout dan perlu login kembali.</span>
      </div>

      <SaveButton loading={isSubmitting} label="Ubah Password" />
    </form>
  );
}

// ─── Notification Row ─────────────────────────────────────────────────────────
function NotifRow({
  id, label, description, checked, onChange,
}: {
  id: string; label: string; description: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <label htmlFor={id} className="text-sm font-semibold text-gray-800 cursor-pointer">
          {label}
        </label>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <ToggleSwitch id={id} checked={checked} onChange={onChange} />
    </div>
  );
}

// ─── Section 5: Danger Zone ───────────────────────────────────────────────────
function DangerZone({
  user, open, onOpenChange, onDeleted,
}: {
  user: AuthUser;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onDeleted: () => void;
}) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { data: res } = await api.delete<ApiResponse<null>>(`/user/${user.id}`);
      if (!res || !res.success) throw new Error(res?.message || 'Gagal menghapus akun');
      toast.success('Akun berhasil dihapus. Sampai jumpa 👋');
      onOpenChange(false);
      setTimeout(onDeleted, 1500);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Endpoint belum tersedia';
      toast.error('Gagal menghapus akun', { description: errorMsg });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-red-100 bg-red-50/50">
          <h2 className="text-base font-bold text-red-700">Zona Berbahaya</h2>
          <p className="text-xs text-red-400 mt-0.5">Tindakan di bawah ini tidak dapat dibatalkan</p>
        </div>
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-800">Hapus Akun</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Menghapus akun Anda secara permanen beserta semua data terkait.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="flex-shrink-0 px-4 py-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-sm font-semibold transition-colors"
          >
            Hapus Akun
          </button>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={open}
        email={user.email}
        onClose={() => onOpenChange(false)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}

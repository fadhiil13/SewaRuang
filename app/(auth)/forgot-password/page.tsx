'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, ArrowLeft, Eye, EyeOff, Loader2, KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const schema = z
  .object({
    newPassword: z.string().min(8, 'Password minimal 8 karakter'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Password tidak cocok',
  });

type ResetForm = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [mounted, setMounted] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Auto-redirect setelah sukses
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => {
      router.push('/login');
    }, 3500);
    return () => clearTimeout(t);
  }, [success, router]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({ resolver: zodResolver(schema) });

  const newPasswordValue = watch('newPassword', '');

  // Password strength
  const strength = getStrength(newPasswordValue);

  const onSubmit = async (values: ResetForm) => {
    if (!token) {
      toast.error('Token tidak valid. Minta tautan reset baru.');
      return;
    }
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
      await axios.post(`${baseUrl}/auth/reset-password`, {
        token,
        newPassword: values.newPassword,
      });
      setSuccess(true);
      toast.success('Password berhasil diperbarui!');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 400 || status === 422) {
          toast.error('Token tidak valid atau sudah kadaluarsa. Minta tautan reset baru.');
        } else {
          toast.error('Terjadi kesalahan. Coba lagi.');
        }
      }
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --teal-400: #2dd4bf; --teal-500: #14b8a6; --teal-600: #0d9488;
          --white: #ffffff; --slate-200: #e2e8f0; --slate-400: #94a3b8;
          --error: #f87171;
        }

        .reset-root {
          min-height: 100dvh;
          display: flex; align-items: center; justify-content: center;
          background: #080f1e;
          font-family: 'Plus Jakarta Sans', sans-serif;
          padding: 2rem 1.25rem;
        }
        .reset-card {
          width: 100%; max-width: 420px;
          opacity: 0; transform: translateY(20px);
          transition: opacity 0.5s cubic-bezier(0.22,1,0.36,1), transform 0.5s cubic-bezier(0.22,1,0.36,1);
        }
        .reset-card.mounted { opacity: 1; transform: none; }

        .brand {
          display: flex; align-items: center; gap: 0.5rem;
          margin-bottom: 2.5rem;
        }
        .brand-icon {
          width: 2rem; height: 2rem;
          background: linear-gradient(135deg, var(--teal-600), var(--teal-400));
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .brand-name {
          font-family: 'Sora', sans-serif;
          font-weight: 700; font-size: 1.05rem; color: var(--white);
        }

        .icon-ring {
          width: 4rem; height: 4rem; border-radius: 50%;
          background: rgba(45,212,191,0.1); border: 1.5px solid rgba(45,212,191,0.2);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 1.5rem;
        }

        .heading {
          font-family: 'Sora', sans-serif;
          font-size: 1.75rem; font-weight: 700; color: var(--white);
          letter-spacing: -0.03em; margin-bottom: 0.5rem;
        }
        .subheading {
          color: var(--slate-400); font-size: 0.9375rem;
          line-height: 1.55; margin-bottom: 2rem;
        }

        .field { margin-bottom: 1.125rem; }
        .field-label {
          display: block; font-size: 0.8125rem; font-weight: 500;
          color: var(--slate-200); margin-bottom: 0.4rem;
        }
        .field-wrapper { position: relative; }
        .field-input {
          width: 100%;
          padding: 0.75rem 2.75rem 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1.5px solid rgba(255,255,255,0.09);
          border-radius: 10px;
          color: var(--white);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.9375rem; outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          -webkit-appearance: none;
        }
        .field-input::placeholder { color: rgba(148,163,184,0.45); }
        .field-input:focus {
          border-color: var(--teal-500);
          box-shadow: 0 0 0 3px rgba(20,184,166,0.15);
          background: rgba(20,184,166,0.05);
        }
        .field-input.has-error { border-color: var(--error); box-shadow: 0 0 0 3px rgba(248,113,113,0.12); }
        .field-toggle {
          position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: var(--slate-400);
          display: flex; padding: 0.25rem; transition: color 0.15s;
        }
        .field-toggle:hover { color: var(--teal-400); }
        .field-error { font-size: 0.75rem; color: var(--error); margin-top: 0.3rem; }

        /* Strength bar */
        .strength-bar-wrap {
          display: flex; gap: 4px; margin-top: 0.5rem; margin-bottom: 0.25rem;
        }
        .strength-seg {
          flex: 1; height: 3px; border-radius: 999px;
          background: rgba(255,255,255,0.08);
          transition: background 0.3s;
        }
        .strength-seg.active-weak { background: #f87171; }
        .strength-seg.active-fair { background: #fbbf24; }
        .strength-seg.active-good { background: #34d399; }
        .strength-seg.active-strong { background: var(--teal-400); }
        .strength-label {
          font-size: 0.7rem; color: var(--slate-400);
          text-align: right; margin-bottom: 0.5rem;
        }

        .btn-submit {
          width: 100%;
          padding: 0.8125rem;
          background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
          color: #fff; border: none; border-radius: 10px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 600; font-size: 0.9375rem;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
          transition: transform 0.12s, box-shadow 0.2s, opacity 0.2s;
          box-shadow: 0 4px 16px rgba(20,184,166,0.28);
          margin-top: 0.5rem;
        }
        .btn-submit:hover:not(:disabled) { box-shadow: 0 6px 24px rgba(20,184,166,0.4); transform: translateY(-1px); }
        .btn-submit:active:not(:disabled) { transform: scale(0.97); }
        .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }

        .back-link {
          display: flex; align-items: center; gap: 0.375rem;
          color: var(--slate-400); font-size: 0.875rem; text-decoration: none;
          margin-top: 1.5rem; transition: color 0.15s;
        }
        .back-link:hover { color: var(--teal-400); }

        /* Invalid token warning */
        .token-warn {
          display: flex; align-items: flex-start; gap: 0.75rem;
          background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.2);
          border-radius: 10px; padding: 1rem; margin-bottom: 1.5rem; color: #fca5a5;
          font-size: 0.875rem; line-height: 1.5;
        }

        /* Success */
        .success-box { text-align: center; padding: 0.5rem 0; }
        .success-icon {
          width: 5rem; height: 5rem;
          background: rgba(45,212,191,0.1); border: 2px solid rgba(45,212,191,0.25);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.5rem;
          animation: popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both;
        }
        .success-heading {
          font-family: 'Sora', sans-serif; font-size: 1.5rem; font-weight: 700;
          color: var(--white); margin-bottom: 0.75rem; letter-spacing: -0.025em;
        }
        .success-body { color: var(--slate-400); font-size: 0.9375rem; line-height: 1.6; margin-bottom: 1.5rem; }
        .redirect-note {
          font-size: 0.8125rem; color: rgba(148,163,184,0.5); margin-bottom: 1.5rem;
        }
        .btn-goto-login {
          display: inline-flex; align-items: center; justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 1.75rem;
          background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
          color: #fff; border: none; border-radius: 10px; cursor: pointer;
          font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 600; font-size: 0.9375rem;
          text-decoration: none;
          transition: transform 0.12s, box-shadow 0.2s;
          box-shadow: 0 4px 16px rgba(20,184,166,0.28);
        }
        .btn-goto-login:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(20,184,166,0.4); }

        @keyframes popIn {
          from { opacity: 0; transform: scale(0.6); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="reset-root">
        <div className={`reset-card ${mounted ? 'mounted' : ''}`}>
          {/* Brand */}
          <div className="brand">
            <div className="brand-icon">
              <Building2 size={15} color="#fff" strokeWidth={2.5} />
            </div>
            <span className="brand-name">WorkSpace.id</span>
          </div>

          {success ? (
            /* ── Success State ── */
            <div className="success-box">
              <div className="success-icon">
                <CheckCircle2 size={36} color="#2dd4bf" strokeWidth={2} />
              </div>
              <h1 className="success-heading">Password diperbarui!</h1>
              <p className="success-body">
                Password Anda berhasil diubah. Anda dapat masuk menggunakan password baru.
              </p>
              <p className="redirect-note">Mengalihkan ke halaman masuk dalam 3 detik…</p>
              <Link href="/login" className="btn-goto-login">
                Masuk sekarang
              </Link>
            </div>
          ) : (
            /* ── Form State ── */
            <>
              {!token && (
                <div className="token-warn">
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Tautan reset tidak valid atau kadaluarsa.{' '}
                    <Link href="/forgot-password" style={{ color: '#fca5a5', fontWeight: 600 }}>
                      Minta tautan baru
                    </Link>.
                  </span>
                </div>
              )}

              <div className="icon-ring">
                <KeyRound size={26} color="#2dd4bf" strokeWidth={1.75} />
              </div>
              <h1 className="heading">Buat password baru</h1>
              <p className="subheading">
                Password baru minimal 8 karakter. Gunakan kombinasi huruf, angka, dan simbol untuk keamanan lebih baik.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* New Password */}
                <div className="field">
                  <label className="field-label" htmlFor="newPassword">Password Baru</label>
                  <div className="field-wrapper">
                    <input
                      id="newPassword"
                      type={showNew ? 'text' : 'password'}
                      autoFocus
                      autoComplete="new-password"
                      placeholder="Minimal 8 karakter"
                      className={`field-input ${errors.newPassword ? 'has-error' : ''}`}
                      {...register('newPassword')}
                    />
                    <button
                      type="button" className="field-toggle"
                      aria-label={showNew ? 'Sembunyikan' : 'Tampilkan'}
                      onClick={() => setShowNew((v) => !v)}
                    >
                      {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  {/* Strength indicator */}
                  {newPasswordValue.length > 0 && (
                    <>
                      <div className="strength-bar-wrap">
                        {[0,1,2,3].map((i) => (
                          <div
                            key={i}
                            className={`strength-seg ${i < strength.score ? `active-${strength.label}` : ''}`}
                          />
                        ))}
                      </div>
                      <div className="strength-label">{strength.text}</div>
                    </>
                  )}

                  {errors.newPassword && <p className="field-error">{errors.newPassword.message}</p>}
                </div>

                {/* Confirm Password */}
                <div className="field">
                  <label className="field-label" htmlFor="confirmPassword">Konfirmasi Password</label>
                  <div className="field-wrapper">
                    <input
                      id="confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Ulangi password baru"
                      className={`field-input ${errors.confirmPassword ? 'has-error' : ''}`}
                      {...register('confirmPassword')}
                    />
                    <button
                      type="button" className="field-toggle"
                      aria-label={showConfirm ? 'Sembunyikan' : 'Tampilkan'}
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
                </div>

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isSubmitting || !token}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
                      Menyimpan…
                    </>
                  ) : 'Simpan Password Baru'}
                </button>
              </form>

              <Link href="/login" className="back-link">
                <ArrowLeft size={15} />
                Kembali 
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// ── Password strength helper ──────────────────────────────────────────────
function getStrength(password: string): { score: number; label: string; text: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const map = [
    { label: 'weak', text: 'Lemah' },
    { label: 'fair', text: 'Cukup' },
    { label: 'good', text: 'Baik' },
    { label: 'strong', text: 'Kuat' },
  ];
  return { score, label: map[Math.min(score - 1, 3)]?.label ?? 'weak', text: map[Math.min(score - 1, 3)]?.text ?? 'Lemah' };
}
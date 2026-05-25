'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Building2, Users, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

// ── Zod Schema ──────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});
type LoginForm = z.infer<typeof loginSchema>;

// ── Auth Store (Zustand) ──────────────────────────────────────────────────
import { useAuthStore } from '@/stores/AuthStore';

// ── Komponen Utama ──────────────────────────────────────────────────────────
export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect');

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const setUser = useAuthStore((s) => s.setUser);
  const setToken = useAuthStore((s) => s.setToken);

  useEffect(() => {
    // Trigger mount animation
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  // ── Submit Handler ─────────────────────────────────────────────────────────
  const onSubmit = async (values: LoginForm) => {
    setIsLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
      const { data: res } = await axios.post(`${baseUrl}/auth/login`, values);

      if (res.success && res.data) {
        const { user, token } = res.data;

        // 1. Simpan token ke localStorage
        localStorage.setItem('ws_token', token);

        // 2. Set user & token di authStore
        setToken(token);
        setUser(user);

        // 3. Sync ke cookie
        // eslint-disable-next-line react-hooks/immutability
        document.cookie = `ws_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

        toast.success(`Selamat datang kembali, ${user.name}!`);

        // 4. Redirect logic
        if (redirectTo) {
          router.push(decodeURIComponent(redirectTo));
        } else if (user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const body = err.response?.data;

        if (status === 401) {
          toast.error('Email atau password salah');
        } else if (status === 422 && body?.errors) {
          // Tampilkan error per field
          Object.entries(body.errors).forEach(([field, msg]) => {
            setError(field as keyof LoginForm, { message: msg as string });
          });
        } else {
          toast.error('Terjadi kesalahan. Coba lagi.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --navy-950: #050d1a;
          --navy-900: #0a1628;
          --navy-800: #0f2040;
          --navy-700: #152a55;
          --teal-400: #2dd4bf;
          --teal-500: #14b8a6;
          --teal-600: #0d9488;
          --amber-400: #fbbf24;
          --slate-200: #e2e8f0;
          --slate-400: #94a3b8;
          --slate-600: #475569;
          --white: #ffffff;
          --error: #f87171;
        }

        .login-root {
          display: flex;
          min-height: 100dvh;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: var(--navy-950);
        }

        /* ── LEFT PANEL ── */
        .panel-left {
          display: none;
          position: relative;
          width: 55%;
          flex-shrink: 0;
          background: var(--navy-900);
          overflow: hidden;
        }

        @media (min-width: 1024px) {
          .panel-left { display: flex; flex-direction: column; }
        }

        .panel-left-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 100%;
          padding: 3rem;
        }

        /* Mesh background */
        .panel-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 30%, rgba(20, 184, 166, 0.12) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 70%, rgba(251, 191, 36, 0.07) 0%, transparent 55%),
            radial-gradient(ellipse 100% 80% at 50% 100%, rgba(10, 22, 40, 0.9) 0%, transparent 80%);
          z-index: 1;
        }

        /* Grid overlay */
        .panel-left::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(45,212,191,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(45,212,191,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          z-index: 1;
        }

        .panel-brand {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }

        .panel-brand-icon {
          width: 2.25rem;
          height: 2.25rem;
          background: linear-gradient(135deg, var(--teal-500), var(--teal-400));
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .panel-brand-name {
          font-family: 'Sora', sans-serif;
          font-weight: 700;
          font-size: 1.2rem;
          color: var(--white);
          letter-spacing: -0.02em;
        }

        .panel-brand-dot {
          color: var(--teal-400);
        }

        .panel-illustration {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 0;
        }

        .panel-bottom {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .panel-quote {
          font-family: 'Sora', sans-serif;
          font-size: 1.5rem;
          font-weight: 600;
          line-height: 1.35;
          color: var(--white);
          letter-spacing: -0.025em;
        }

        .panel-quote span {
          color: var(--teal-400);
        }

        .panel-stats {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: var(--slate-400);
          font-size: 0.875rem;
        }

        .panel-stats-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(45,212,191,0.1);
          border: 1px solid rgba(45,212,191,0.2);
          border-radius: 999px;
          padding: 0.375rem 0.875rem;
          color: var(--teal-400);
          font-size: 0.8125rem;
          font-weight: 500;
        }

        /* ── RIGHT PANEL ── */
        .panel-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.5rem;
          background: #080f1e;
          min-height: 100dvh;
          overflow-y: auto;
        }

        @media (min-width: 1024px) {
          .panel-right {
            padding: 3rem 3.5rem;
          }
        }

        .form-container {
          width: 100%;
          max-width: 400px;
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.55s cubic-bezier(0.22,1,0.36,1), transform 0.55s cubic-bezier(0.22,1,0.36,1);
        }

        .form-container.mounted {
          opacity: 1;
          transform: translateY(0);
        }

        /* Mobile brand header */
        .mobile-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 2.5rem;
        }

        @media (min-width: 1024px) {
          .mobile-brand { display: none; }
        }

        .mobile-brand-icon {
          width: 2rem;
          height: 2rem;
          background: linear-gradient(135deg, var(--teal-500), var(--teal-400));
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mobile-brand-name {
          font-family: 'Sora', sans-serif;
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--white);
        }

        .form-heading {
          font-family: 'Sora', sans-serif;
          font-size: 1.875rem;
          font-weight: 700;
          color: var(--white);
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin-bottom: 0.375rem;
        }

        .form-subheading {
          color: var(--slate-400);
          font-size: 0.9375rem;
          margin-bottom: 2rem;
        }

        /* Fields */
        .field {
          margin-bottom: 1.125rem;
        }

        .field-label {
          display: block;
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--slate-200);
          margin-bottom: 0.4rem;
        }

        .field-wrapper {
          position: relative;
        }

        .field-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1.5px solid rgba(255,255,255,0.09);
          border-radius: 10px;
          color: var(--white);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.9375rem;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
          -webkit-appearance: none;
        }

        .field-input::placeholder {
          color: rgba(148,163,184,0.5);
        }

        .field-input:focus {
          border-color: var(--teal-500);
          background: rgba(20,184,166,0.06);
          box-shadow: 0 0 0 3px rgba(20,184,166,0.15);
        }

        .field-input.has-error {
          border-color: var(--error);
          box-shadow: 0 0 0 3px rgba(248,113,113,0.12);
        }

        .field-input.padded-right {
          padding-right: 2.75rem;
        }

        .field-toggle {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: var(--slate-400);
          display: flex;
          padding: 0.25rem;
          transition: color 0.15s;
        }

        .field-toggle:hover { color: var(--teal-400); }

        .field-error {
          font-size: 0.75rem;
          color: var(--error);
          margin-top: 0.3rem;
        }

        /* Forgot password row */
        .forgot-row {
          display: flex;
          justify-content: flex-end;
          margin-top: 0.35rem;
          margin-bottom: 0.75rem;
        }

        .forgot-link {
          font-size: 0.8125rem;
          color: var(--teal-400);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.15s;
        }

        .forgot-link:hover { color: var(--teal-300, #5eead4); }

        /* Submit button */
        .btn-submit {
          width: 100%;
          padding: 0.8125rem 1rem;
          background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
          color: var(--white);
          border: none;
          border-radius: 10px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: transform 0.12s ease, box-shadow 0.2s ease, opacity 0.2s;
          box-shadow: 0 4px 16px rgba(20,184,166,0.3);
          margin-top: 0.25rem;
        }

        .btn-submit:hover:not(:disabled) {
          box-shadow: 0 6px 24px rgba(20,184,166,0.45);
          transform: translateY(-1px);
        }

        .btn-submit:active:not(:disabled) {
          transform: scale(0.97);
          box-shadow: 0 2px 8px rgba(20,184,166,0.2);
        }

        .btn-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Divider */
        .divider {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          margin: 1.375rem 0;
          color: var(--slate-600);
          font-size: 0.8125rem;
        }

        .divider::before,
        .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.07);
        }

        /* Guest button */
        .btn-guest {
          width: 100%;
          padding: 0.8125rem 1rem;
          background: transparent;
          color: var(--slate-200);
          border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 500;
          font-size: 0.9375rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: border-color 0.2s, background 0.2s, color 0.2s;
        }

        .btn-guest:hover {
          border-color: rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.04);
          color: var(--white);
        }

        /* Register link */
        .register-row {
          text-align: center;
          margin-top: 1.75rem;
          font-size: 0.875rem;
          color: var(--slate-400);
        }

        .register-link {
          color: var(--teal-400);
          font-weight: 600;
          text-decoration: none;
          transition: color 0.15s;
        }

        .register-link:hover { color: #5eead4; }
      `}</style>

      <div className="login-root">
        {/* ── LEFT PANEL ─────────────────────────────────────── */}
        <div className="panel-left">
          <div className="panel-left-inner">
            {/* Brand */}
            <div className="panel-brand">
              <div className="panel-brand-icon">
                <Building2 size={18} color="#fff" strokeWidth={2.5} />
              </div>
              <span className="panel-brand-name">
                WorkSpace<span className="panel-brand-dot">.</span>id
              </span>
            </div>

            {/* SVG Illustration */}
            <div className="panel-illustration">
              <WorkspaceIllustration />
            </div>

            {/* Quote + Stats */}
            <div className="panel-bottom">
              <p className="panel-quote">
                &ldquo;Ruang kerja yang nyaman,{' '}
                <span>ide yang lebih produktif.</span>&rdquo;
              </p>
              <div className="panel-stats">
                <div className="panel-stats-badge">
                  <Users size={13} />
                  10.000+ pengguna aktif
                </div>
                <div className="panel-stats-badge">
                  <Sparkles size={13} />
                  500+ workspace
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ────────────────────────────────────── */}
        <div className="panel-right">
          <div className={`form-container ${mounted ? 'mounted' : ''}`}>
            {/* Mobile Brand */}
            <div className="mobile-brand">
              <div className="mobile-brand-icon">
                <Building2 size={16} color="#fff" strokeWidth={2.5} />
              </div>
              <span className="mobile-brand-name">WorkSpace.id</span>
            </div>

            <h1 className="form-heading">Selamat datang</h1>
            <p className="form-subheading">Masuk ke akun Anda</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              {/* Email */}
              <div className="field">
                <label className="field-label" htmlFor="email">
                  Email
                </label>
                <div className="field-wrapper">
                  <input
                    id="email"
                    type="email"
                    autoFocus
                    autoComplete="email"
                    placeholder="nama@email.com"
                    className={`field-input ${errors.email ? 'has-error' : ''}`}
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="field-error">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="field">
                <label className="field-label" htmlFor="password">
                  Password
                </label>
                <div className="field-wrapper">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Minimal 6 karakter"
                    className={`field-input padded-right ${errors.password ? 'has-error' : ''}`}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    className="field-toggle"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="field-error">{errors.password.message}</p>
                )}
              </div>

              {/* Forgot Password */}
              <div className="forgot-row">
                <Link href="/forgot-password" className="forgot-link">
                  Lupa password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="btn-submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} style={{ animation: 'spin 0.8s linear infinite' }} />
                    Memproses…
                  </>
                ) : (
                  <>
                    Masuk
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="divider">atau</div>

            {/* Guest */}
            <button
              className="btn-guest"
              onClick={() => router.push('/spaces')}
              type="button"
            >
              Masuk sebagai Tamu
            </button>

            {/* Register */}
            <p className="register-row">
              Belum punya akun?{' '}
              <Link href="/register" className="register-link">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}

// ── SVG Illustration Component ─────────────────────────────────────────────
function WorkspaceIllustration() {
  return (
    <svg
      viewBox="0 0 480 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 440, height: 'auto' }}
    >
      {/* Floor */}
      <ellipse cx="240" cy="340" rx="200" ry="20" fill="rgba(45,212,191,0.06)" />

      {/* Back wall */}
      <rect x="60" y="60" width="360" height="240" rx="4" fill="rgba(15,32,64,0.8)" stroke="rgba(45,212,191,0.12)" strokeWidth="1" />

      {/* Window */}
      <rect x="160" y="80" width="160" height="100" rx="3" fill="rgba(45,212,191,0.07)" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <line x1="240" y1="80" x2="240" y2="180" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      <line x1="160" y1="130" x2="320" y2="130" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      {/* Window glow */}
      <rect x="160" y="80" width="160" height="100" rx="3" fill="url(#windowGlow)" />

      {/* Desk */}
      <rect x="100" y="230" width="280" height="14" rx="3" fill="#152a55" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <rect x="110" y="244" width="12" height="56" rx="2" fill="#0f2040" />
      <rect x="358" y="244" width="12" height="56" rx="2" fill="#0f2040" />
      <rect x="130" y="244" width="220" height="6" rx="2" fill="#0a1628" />

      {/* Monitor */}
      <rect x="185" y="170" width="110" height="64" rx="4" fill="#0a1628" stroke="rgba(45,212,191,0.25)" strokeWidth="1.5" />
      <rect x="188" y="173" width="104" height="58" rx="2" fill="#061224" />
      {/* Monitor screen content */}
      <rect x="193" y="178" width="60" height="5" rx="1.5" fill="rgba(45,212,191,0.5)" />
      <rect x="193" y="187" width="40" height="3" rx="1" fill="rgba(255,255,255,0.15)" />
      <rect x="193" y="193" width="50" height="3" rx="1" fill="rgba(255,255,255,0.1)" />
      <rect x="193" y="199" width="35" height="3" rx="1" fill="rgba(255,255,255,0.08)" />
      <rect x="260" y="178" width="28" height="28" rx="3" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.2)" strokeWidth="0.5" />
      <rect x="263" y="181" width="22" height="12" rx="1" fill="rgba(45,212,191,0.2)" />
      {/* Monitor stand */}
      <rect x="233" y="234" width="14" height="4" rx="1" fill="#152a55" />
      <rect x="236" y="230" width="8" height="6" rx="1" fill="#0f2040" />

      {/* Keyboard */}
      <rect x="192" y="222" width="96" height="10" rx="2" fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      {[0,1,2,3,4,5,6,7,8,9].map((i) => (
        <rect key={i} x={196 + i * 9} y={224} width="7" height="3" rx="0.5" fill="rgba(255,255,255,0.06)" />
      ))}
      {[0,1,2,3,4,5,6,7,8].map((i) => (
        <rect key={i} x={198 + i * 9} y={229} width="7" height="2" rx="0.5" fill="rgba(255,255,255,0.05)" />
      ))}

      {/* Mouse */}
      <rect x="298" y="222" width="18" height="12" rx="5" fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      <line x1="307" y1="222" x2="307" y2="228" stroke="rgba(45,212,191,0.2)" strokeWidth="0.5" />

      {/* Coffee mug */}
      <rect x="340" y="213" width="20" height="18" rx="3" fill="#0f2040" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <path d="M360 219 Q368 219 368 224 Q368 229 360 229" stroke="rgba(45,212,191,0.2)" strokeWidth="1" fill="none" />
      <rect x="342" y="215" width="16" height="6" rx="1" fill="rgba(251,191,36,0.15)" />
      {/* Steam */}
      <path d="M347 210 Q349 206 347 202" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M353 209 Q355 205 353 201" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none" strokeLinecap="round" />

      {/* Plant */}
      <rect x="104" y="215" width="12" height="16" rx="2" fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      <circle cx="110" cy="205" r="12" fill="rgba(16,185,129,0.2)" />
      <circle cx="104" cy="210" r="8" fill="rgba(16,185,129,0.15)" />
      <circle cx="116" cy="209" r="9" fill="rgba(16,185,129,0.18)" />

      {/* Lamp */}
      <rect x="137" y="200" width="4" height="32" rx="1" fill="#152a55" />
      <rect x="141" y="200" width="20" height="4" rx="1" fill="#152a55" />
      <ellipse cx="161" cy="203" rx="12" ry="6" fill="#1e3a5f" stroke="rgba(251,191,36,0.3)" strokeWidth="1" />
      <ellipse cx="161" cy="203" rx="8" ry="4" fill="rgba(251,191,36,0.15)" />

      {/* Floating dots accent */}
      <circle cx="380" cy="100" r="3" fill="rgba(45,212,191,0.4)" />
      <circle cx="395" cy="115" r="2" fill="rgba(45,212,191,0.25)" />
      <circle cx="370" cy="120" r="1.5" fill="rgba(45,212,191,0.3)" />
      <circle cx="85" cy="95" r="2.5" fill="rgba(251,191,36,0.3)" />
      <circle cx="73" cy="110" r="1.5" fill="rgba(251,191,36,0.2)" />

      <defs>
        <radialGradient id="windowGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(45,212,191,0.08)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  );
}
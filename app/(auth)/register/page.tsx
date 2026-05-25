'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import axios from 'axios'
import {
  Eye, EyeOff, Building2, ArrowRight, Loader2,
  Check, ChevronLeft, Users, Sparkles,
} from 'lucide-react'
import { useAuthStore } from '@/stores/AuthStore'

// ── Zod Schemas ──────────────────────────────────────────────────────────────

const step1Schema = z
  .object({
    name: z.string().min(3, 'Nama minimal 3 karakter'),
    email: z.string().email('Email tidak valid'),
    password: z
      .string()
      .min(8, 'Password minimal 8 karakter')
      .regex(/[A-Z]/, 'Harus ada huruf kapital')
      .regex(/[0-9]/, 'Harus ada angka'),
    confirmPassword: z.string(),
   agree: z.literal(true, {
  error: 'Kamu harus menyetujui syarat & ketentuan',
  }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Password tidak cocok',
    path: ['confirmPassword'],
  })

const step2Schema = z.object({
  phone: z
    .string()
    .regex(/^(\+62|08)[0-9]{8,11}$/, 'Format nomor tidak valid')
    .optional()
    .or(z.literal('')),
  city: z.string().optional(),
  referralCode: z.string().optional(),
})

type Step1Values = z.infer<typeof step1Schema>
type Step2Values = z.infer<typeof step2Schema>

// ── Data ─────────────────────────────────────────────────────────────────────

const CITIES = [
  'Jakarta Selatan', 'Jakarta Pusat', 'Jakarta Barat', 'Jakarta Utara', 'Jakarta Timur',
  'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar', 'Palembang',
  'Tangerang', 'Depok', 'Bekasi', 'Bogor', 'Malang', 'Yogyakarta',
  'Denpasar', 'Balikpapan', 'Manado',
]

// ── Password Strength ─────────────────────────────────────────────────────────

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  if (score <= 2) return { score, label: 'Lemah', color: '#f87171' }
  if (score <= 3) return { score, label: 'Cukup', color: '#fbbf24' }
  return { score, label: 'Kuat', color: '#2dd4bf' }
}

// ── SVG Illustration ──────────────────────────────────────────────────────────

function RegisterIllustration() {
  return (
    <svg
      viewBox="0 0 480 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 420, height: 'auto' }}
    >
      {/* Floor shadow */}
      <ellipse cx="240" cy="345" rx="180" ry="16" fill="rgba(45,212,191,0.06)" />

      {/* Back wall */}
      <rect x="70" y="55" width="340" height="250" rx="4"
        fill="rgba(15,32,64,0.8)" stroke="rgba(45,212,191,0.12)" strokeWidth="1" />

      {/* Large window */}
      <rect x="155" y="75" width="170" height="110" rx="3"
        fill="rgba(45,212,191,0.06)" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <line x1="240" y1="75" x2="240" y2="185" stroke="rgba(45,212,191,0.14)" strokeWidth="1" />
      <line x1="155" y1="130" x2="325" y2="130" stroke="rgba(45,212,191,0.14)" strokeWidth="1" />
      <rect x="155" y="75" width="170" height="110" rx="3" fill="url(#winGlow)" />

      {/* Clipboard/form on wall */}
      <rect x="355" y="80" width="44" height="56" rx="3"
        fill="#0a1628" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <rect x="359" y="85" width="36" height="4" rx="1" fill="rgba(45,212,191,0.4)" />
      <rect x="359" y="93" width="26" height="2.5" rx="1" fill="rgba(255,255,255,0.1)" />
      <rect x="359" y="99" width="30" height="2.5" rx="1" fill="rgba(255,255,255,0.08)" />
      <rect x="359" y="105" width="22" height="2.5" rx="1" fill="rgba(255,255,255,0.08)" />
      <rect x="359" y="112" width="28" height="2.5" rx="1" fill="rgba(255,255,255,0.06)" />
      <circle cx="389" cy="126" r="8" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.4)" strokeWidth="1" />
      <path d="M385 126 L388 129 L393 123" stroke="#2dd4bf" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {/* Desk surface */}
      <rect x="90" y="235" width="300" height="14" rx="3"
        fill="#152a55" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <rect x="100" y="249" width="12" height="50" rx="2" fill="#0f2040" />
      <rect x="368" y="249" width="12" height="50" rx="2" fill="#0f2040" />
      <rect x="118" y="249" width="244" height="6" rx="2" fill="#0a1628" />

      {/* Monitor */}
      <rect x="185" y="172" width="110" height="66" rx="4"
        fill="#0a1628" stroke="rgba(45,212,191,0.25)" strokeWidth="1.5" />
      <rect x="188" y="175" width="104" height="60" rx="2" fill="#061224" />
      {/* Screen UI: form mock */}
      <rect x="194" y="180" width="55" height="4" rx="1.5" fill="rgba(45,212,191,0.5)" />
      <rect x="194" y="188" width="92" height="8" rx="2"
        fill="rgba(255,255,255,0.04)" stroke="rgba(45,212,191,0.18)" strokeWidth="0.5" />
      <rect x="194" y="200" width="92" height="8" rx="2"
        fill="rgba(255,255,255,0.04)" stroke="rgba(45,212,191,0.18)" strokeWidth="0.5" />
      <rect x="194" y="212" width="92" height="8" rx="2"
        fill="rgba(255,255,255,0.04)" stroke="rgba(45,212,191,0.18)" strokeWidth="0.5" />
      <rect x="194" y="224" width="50" height="7" rx="2" fill="rgba(20,184,166,0.5)" />
      {/* Monitor stand */}
      <rect x="234" y="238" width="12" height="4" rx="1" fill="#152a55" />
      <rect x="237" y="234" width="6" height="5" rx="1" fill="#0f2040" />

      {/* Keyboard */}
      <rect x="192" y="225" width="96" height="10" rx="2"
        fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={196 + i * 9} y={227} width="7" height="3" rx="0.5" fill="rgba(255,255,255,0.06)" />
      ))}

      {/* Mouse */}
      <rect x="298" y="225" width="18" height="12" rx="5"
        fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      <line x1="307" y1="225" x2="307" y2="231" stroke="rgba(45,212,191,0.2)" strokeWidth="0.5" />

      {/* Coffee mug */}
      <rect x="340" y="215" width="20" height="18" rx="3"
        fill="#0f2040" stroke="rgba(45,212,191,0.2)" strokeWidth="1" />
      <path d="M360 221 Q368 221 368 226 Q368 231 360 231"
        stroke="rgba(45,212,191,0.2)" strokeWidth="1" fill="none" />
      <rect x="342" y="217" width="16" height="6" rx="1" fill="rgba(251,191,36,0.15)" />
      <path d="M347 212 Q349 208 347 204" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M353 211 Q355 207 353 203" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none" strokeLinecap="round" />

      {/* Plant */}
      <rect x="100" y="216" width="12" height="18" rx="2"
        fill="#0f2040" stroke="rgba(45,212,191,0.15)" strokeWidth="1" />
      <circle cx="106" cy="206" r="12" fill="rgba(16,185,129,0.18)" />
      <circle cx="100" cy="212" r="8" fill="rgba(16,185,129,0.13)" />
      <circle cx="112" cy="211" r="9" fill="rgba(16,185,129,0.16)" />

      {/* Step indicator motif (decorative) */}
      <circle cx="228" cy="158" r="5" fill="rgba(45,212,191,0.6)" />
      <rect x="236" y="155" width="22" height="5" rx="2.5" fill="rgba(45,212,191,0.15)" />
      <circle cx="261" cy="158" r="5" fill="rgba(45,212,191,0.2)" stroke="rgba(45,212,191,0.4)" strokeWidth="1" />

      {/* Floating accent dots */}
      <circle cx="390" cy="98" r="3" fill="rgba(45,212,191,0.4)" />
      <circle cx="403" cy="112" r="2" fill="rgba(45,212,191,0.25)" />
      <circle cx="378" cy="118" r="1.5" fill="rgba(45,212,191,0.3)" />
      <circle cx="82" cy="90" r="2.5" fill="rgba(251,191,36,0.3)" />
      <circle cx="70" cy="106" r="1.5" fill="rgba(251,191,36,0.2)" />
      <circle cx="94" cy="112" r="1" fill="rgba(251,191,36,0.15)" />

      <defs>
        <radialGradient id="winGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(45,212,191,0.08)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
    </svg>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const router = useRouter()
  const setUser = useAuthStore((s) => s.setUser)
  const setToken = useAuthStore((s) => s.setToken)

  const [step, setStep] = useState<1 | 2>(1)
  const [step1Data, setStep1Data] = useState<Step1Values | null>(null)
  const [slideDir, setSlideDir] = useState<'forward' | 'back'>('forward')
  const [animating, setAnimating] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [agreeChecked, setAgreeChecked] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50)
    return () => clearTimeout(t)
  }, [])

  const form1 = useForm<Step1Values>({
    resolver: zodResolver(step1Schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', agree: undefined },
    mode: 'onChange',
  })

  const form2 = useForm<Step2Values>({
    resolver: zodResolver(step2Schema),
    defaultValues: { phone: '', city: '', referralCode: '' },
  })

  const watchPassword = form1.watch('password')
  const watchConfirm = form1.watch('confirmPassword')
  const strength = getPasswordStrength(watchPassword)

  const goToStep = useCallback((target: 1 | 2, dir: 'forward' | 'back') => {
    setSlideDir(dir)
    setAnimating(true)
    setTimeout(() => {
      setStep(target)
      setAnimating(false)
    }, 220)
  }, [])

  const handleStep1Submit = (values: Step1Values) => {
    setStep1Data(values)
    setEmailError(false)
    goToStep(2, 'forward')
  }

  const submitRegister = async (profileData: Step2Values) => {
    if (!step1Data) return
    setIsLoading(true)
    const payload = {
      name: step1Data.name,
      email: step1Data.email,
      password: step1Data.password,
      ...(profileData.phone ? { phone: profileData.phone } : {}),
      ...(profileData.city ? { city: profileData.city } : {}),
    }
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
      const { data } = await axios.post(`${baseUrl}/auth/register`, payload)
      if (data.success && data.data) {
        const { token, user } = data.data
        localStorage.setItem('ws_token', token)
        document.cookie = `ws_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
        setToken(token)
        setUser(user)
        toast.success(`Selamat datang, ${user.name}! Akun berhasil dibuat.`)
        router.push('/')
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status
        const body = err.response?.data
        if (status === 409) {
          toast.error('Email sudah terdaftar. Coba masuk atau gunakan email lain.')
          setEmailError(true)
          goToStep(1, 'back')
          setTimeout(() => {
            form1.setError('email', { message: 'Email ini sudah digunakan' })
          }, 300)
        } else if (status === 422) {
          const errors = body?.errors as Record<string, string> | undefined
          if (errors) {
            Object.entries(errors).forEach(([field, msg]) => {
              if (field in form1.getValues()) {
                form1.setError(field as keyof Step1Values, { message: msg })
              }
            })
            goToStep(1, 'back')
          }
          toast.error(body?.message ?? 'Data tidak valid, periksa kembali.')
        } else {
          toast.error(body?.message ?? 'Terjadi kesalahan. Coba lagi.')
        }
      } else {
        toast.error('Tidak dapat terhubung ke server.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSkip = () => {
    if (step1Data) submitRegister({})
  }

  // ── CSS ───────────────────────────────────────────────────────────────────

  const css = `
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

    .reg-root {
      display: flex; min-height: 100dvh;
      font-family: 'Plus Jakarta Sans', sans-serif;
      background: var(--navy-950);
    }

    /* LEFT PANEL */
    .reg-left {
      display: none; position: relative;
      width: 55%; flex-shrink: 0;
      background: var(--navy-900); overflow: hidden;
    }
    @media (min-width: 1024px) { .reg-left { display: flex; flex-direction: column; } }
    .reg-left-inner {
      position: relative; z-index: 2;
      display: flex; flex-direction: column;
      justify-content: space-between;
      height: 100%; padding: 3rem;
    }
    .reg-left::before {
      content: ''; position: absolute; inset: 0;
      background:
        radial-gradient(ellipse 80% 60% at 20% 30%, rgba(20,184,166,0.12) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 80% 70%, rgba(251,191,36,0.07) 0%, transparent 55%),
        radial-gradient(ellipse 100% 80% at 50% 100%, rgba(10,22,40,0.9) 0%, transparent 80%);
      z-index: 1;
    }
    .reg-left::after {
      content: ''; position: absolute; inset: 0;
      background-image:
        linear-gradient(rgba(45,212,191,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(45,212,191,0.04) 1px, transparent 1px);
      background-size: 48px 48px; z-index: 1;
    }

    .reg-brand { display: flex; align-items: center; gap: 0.625rem; }
    .reg-brand-icon {
      width: 2.25rem; height: 2.25rem;
      background: linear-gradient(135deg, var(--teal-500), var(--teal-400));
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .reg-brand-name {
      font-family: 'Sora', sans-serif;
      font-weight: 700; font-size: 1.2rem;
      color: var(--white); letter-spacing: -0.02em;
    }
    .reg-brand-dot { color: var(--teal-400); }

    .reg-illus { flex: 1; display: flex; align-items: center; justify-content: center; padding: 2rem 0; }

    .reg-panel-bottom { display: flex; flex-direction: column; gap: 1.5rem; }
    .reg-panel-quote {
      font-family: 'Sora', sans-serif;
      font-size: 1.5rem; font-weight: 600;
      line-height: 1.35; color: var(--white);
      letter-spacing: -0.025em;
    }
    .reg-panel-quote span { color: var(--teal-400); }
    .reg-panel-stats { display: flex; align-items: center; gap: 0.75rem; }
    .reg-stats-badge {
      display: flex; align-items: center; gap: 0.5rem;
      background: rgba(45,212,191,0.1);
      border: 1px solid rgba(45,212,191,0.2);
      border-radius: 999px; padding: 0.375rem 0.875rem;
      color: var(--teal-400); font-size: 0.8125rem; font-weight: 500;
    }

    /* RIGHT PANEL */
    .reg-right {
      flex: 1; display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      padding: 2rem 1.5rem; background: #080f1e;
      min-height: 100dvh; overflow-y: auto;
    }
    @media (min-width: 1024px) { .reg-right { padding: 2.5rem 3.5rem; } }

    .reg-wrap {
      width: 100%; max-width: 400px;
      opacity: 0; transform: translateY(24px);
      transition: opacity 0.55s cubic-bezier(0.22,1,0.36,1), transform 0.55s cubic-bezier(0.22,1,0.36,1);
    }
    .reg-wrap.mounted { opacity: 1; transform: translateY(0); }

    /* Mobile brand */
    .reg-mob-brand { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2.5rem; }
    @media (min-width: 1024px) { .reg-mob-brand { display: none; } }
    .reg-mob-brand-icon {
      width: 2rem; height: 2rem;
      background: linear-gradient(135deg, var(--teal-500), var(--teal-400));
      border-radius: 8px; display: flex; align-items: center; justify-content: center;
    }
    .reg-mob-brand-name { font-family: 'Sora', sans-serif; font-weight: 700; font-size: 1.1rem; color: var(--white); }

    /* Step indicator */
    .reg-steps { display: flex; align-items: center; gap: 0.625rem; margin-bottom: 1.75rem; }
    .reg-step-dot {
      width: 2rem; height: 2rem; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-family: 'Sora', sans-serif; font-size: 0.8rem; font-weight: 600;
      flex-shrink: 0; transition: all 0.3s ease;
    }
    .reg-step-dot.active {
      background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
      color: var(--white); box-shadow: 0 0 0 3px rgba(20,184,166,0.2);
    }
    .reg-step-dot.done {
      background: rgba(45,212,191,0.12);
      border: 1.5px solid var(--teal-500); color: var(--teal-400);
    }
    .reg-step-dot.idle {
      background: rgba(255,255,255,0.04);
      border: 1.5px solid rgba(255,255,255,0.1); color: var(--slate-600);
    }
    .reg-step-lbl { font-size: 0.8125rem; font-weight: 500; }
    .reg-step-lbl.active { color: var(--slate-200); }
    .reg-step-lbl.done { color: var(--teal-400); }
    .reg-step-lbl.idle { color: var(--slate-600); }
    .reg-step-line { height: 1px; width: 2rem; flex-shrink: 0; transition: background 0.4s; }
    .reg-step-line.done { background: rgba(45,212,191,0.35); }
    .reg-step-line.idle { background: rgba(255,255,255,0.07); }

    /* Heading */
    .reg-h1 {
      font-family: 'Sora', sans-serif;
      font-size: 1.875rem; font-weight: 700;
      color: var(--white); letter-spacing: -0.03em;
      line-height: 1.1; margin-bottom: 0.35rem;
    }
    .reg-sub { color: var(--slate-400); font-size: 0.9375rem; margin-bottom: 1.875rem; }

    /* Slide */
    .reg-slide-wrap { overflow: hidden; }
    .reg-slide {
      transition: opacity 0.22s ease, transform 0.22s ease;
    }
    .reg-slide.animating-fwd { opacity: 0; transform: translateX(-32px); }
    .reg-slide.animating-back { opacity: 0; transform: translateX(32px); }
    .reg-slide.visible { opacity: 1; transform: translateX(0); }

    /* Field */
    .field { margin-bottom: 1.125rem; }
    .field-label {
      display: block; font-size: 0.8125rem; font-weight: 500;
      color: var(--slate-200); margin-bottom: 0.4rem;
    }
    .field-opt { color: var(--slate-600); font-weight: 400; margin-left: 0.3rem; }
    .field-wrap { position: relative; }
    .field-input {
      width: 100%; padding: 0.75rem 1rem;
      background: rgba(255,255,255,0.04);
      border: 1.5px solid rgba(255,255,255,0.09);
      border-radius: 10px; color: var(--white);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 0.9375rem; outline: none;
      transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
      -webkit-appearance: none;
    }
    .field-input::placeholder { color: rgba(148,163,184,0.45); }
    .field-input:focus {
      border-color: var(--teal-500);
      background: rgba(20,184,166,0.06);
      box-shadow: 0 0 0 3px rgba(20,184,166,0.15);
    }
    .field-input.err { border-color: var(--error); box-shadow: 0 0 0 3px rgba(248,113,113,0.12); }
    .field-input.ok { border-color: var(--teal-500); }
    .field-input.pr { padding-right: 2.75rem; }
    .field-input.pr2 { padding-right: 4.5rem; }
    .field-toggle {
      position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer;
      color: var(--slate-400); display: flex; padding: 0.25rem;
      transition: color 0.15s;
    }
    .field-toggle:hover { color: var(--teal-400); }
    .field-error { font-size: 0.75rem; color: var(--error); margin-top: 0.3rem; }
    .field-hint { font-size: 0.75rem; color: var(--slate-600); margin-top: 0.3rem; }

    /* Select */
    .field-select {
      width: 100%; padding: 0.75rem 2.5rem 0.75rem 1rem;
      background: rgba(255,255,255,0.04);
      border: 1.5px solid rgba(255,255,255,0.09);
      border-radius: 10px; color: var(--white);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 0.9375rem; outline: none; appearance: none; cursor: pointer;
      transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
    }
    .field-select:focus {
      border-color: var(--teal-500);
      background: rgba(20,184,166,0.06);
      box-shadow: 0 0 0 3px rgba(20,184,166,0.15);
    }
    .field-select option { background: #0f2040; color: var(--white); }
    .field-select-arrow {
      position: absolute; right: 0.875rem; top: 50%; transform: translateY(-50%);
      pointer-events: none; color: var(--slate-600);
    }

    /* Strength */
    .strength-bars { display: flex; gap: 3px; margin-top: 0.45rem; height: 3px; }
    .strength-bar { flex: 1; border-radius: 999px; background: rgba(255,255,255,0.07); transition: background 0.3s; }
    .strength-lbl { font-size: 0.75rem; font-weight: 500; margin-top: 0.3rem; }

    /* Checkbox */
    .checkbox-row { display: flex; align-items: flex-start; gap: 0.625rem; }
    .reg-cb {
      width: 1.125rem; height: 1.125rem; flex-shrink: 0; margin-top: 1px;
      border: 1.5px solid rgba(255,255,255,0.15);
      border-radius: 4px; background: rgba(255,255,255,0.04);
      cursor: pointer; appearance: none;
      transition: border-color 0.2s, background 0.2s;
    }
    .reg-cb:checked {
      background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
      border-color: var(--teal-500);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Cpath d='M2 5l2.5 2.5 3.5-4' stroke='white' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: center; background-size: 65%;
    }
    .cb-label { font-size: 0.8125rem; color: var(--slate-400); line-height: 1.55; cursor: pointer; }
    .cb-link { color: var(--teal-400); font-weight: 500; text-decoration: none; transition: color 0.15s; }
    .cb-link:hover { color: #5eead4; }

    /* Back btn */
    .back-btn {
      display: flex; align-items: center; gap: 0.375rem;
      background: none; border: none; cursor: pointer;
      color: var(--slate-400);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 0.875rem; padding: 0; margin-bottom: 1.25rem;
      transition: color 0.15s;
    }
    .back-btn:hover { color: var(--teal-400); }

    /* Buttons */
    .btn-primary {
      width: 100%; padding: 0.8125rem 1rem;
      background: linear-gradient(135deg, var(--teal-600), var(--teal-500));
      color: var(--white); border: none; border-radius: 10px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 600; font-size: 0.9375rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      transition: transform 0.12s ease, box-shadow 0.2s ease, opacity 0.2s;
      box-shadow: 0 4px 16px rgba(20,184,166,0.3);
      margin-top: 0.375rem;
    }
    .btn-primary:hover:not(:disabled) { box-shadow: 0 6px 24px rgba(20,184,166,0.45); transform: translateY(-1px); }
    .btn-primary:active:not(:disabled) { transform: scale(0.97); box-shadow: 0 2px 8px rgba(20,184,166,0.2); }
    .btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }

    .btn-secondary {
      width: 100%; padding: 0.8125rem 1rem; margin-top: 0.625rem;
      background: transparent; color: var(--slate-400);
      border: 1.5px solid rgba(255,255,255,0.08); border-radius: 10px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 500; font-size: 0.875rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: border-color 0.2s, color 0.2s, background 0.2s;
    }
    .btn-secondary:hover:not(:disabled) {
      border-color: rgba(255,255,255,0.18); color: var(--slate-200);
      background: rgba(255,255,255,0.03);
    }
    .btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Info box */
    .info-box {
      background: rgba(45,212,191,0.07);
      border: 1px solid rgba(45,212,191,0.18);
      border-radius: 8px; padding: 0.65rem 0.875rem;
      font-size: 0.8rem; color: rgba(45,212,191,0.8);
      line-height: 1.5; margin-top: 0.5rem; margin-bottom: 0.25rem;
    }

    /* Login row */
    .login-row { text-align: center; margin-top: 1.875rem; font-size: 0.875rem; color: var(--slate-400); }
    .login-link { color: var(--teal-400); font-weight: 600; text-decoration: none; transition: color 0.15s; }
    .login-link:hover { color: #5eead4; }

    @keyframes spin { to { transform: rotate(360deg); } }
  `

  return (
    <>
      <style>{css}</style>

      <div className="reg-root">
        {/* ── LEFT PANEL ── */}
        <div className="reg-left">
          <div className="reg-left-inner">
            <div className="reg-brand">
              <div className="reg-brand-icon">
                <Building2 size={18} color="#fff" strokeWidth={2.5} />
              </div>
              <span className="reg-brand-name">
                WorkSpace<span className="reg-brand-dot">.</span>id
              </span>
            </div>

            <div className="reg-illus">
              <RegisterIllustration />
            </div>

            <div className="reg-panel-bottom">
              <p className="reg-panel-quote">
                &ldquo;Mulai perjalanan <span>produktifmu</span> hari ini.&rdquo;
              </p>
              <div className="reg-panel-stats">
                <div className="reg-stats-badge">
                  <Users size={13} />
                  10.000+ pengguna aktif
                </div>
                <div className="reg-stats-badge">
                  <Sparkles size={13} />
                  500+ workspace
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="reg-right">
          <div className={`reg-wrap ${mounted ? 'mounted' : ''}`}>

            {/* Mobile brand */}
            <div className="reg-mob-brand">
              <div className="reg-mob-brand-icon">
                <Building2 size={16} color="#fff" strokeWidth={2.5} />
              </div>
              <span className="reg-mob-brand-name">WorkSpace.id</span>
            </div>

            {/* Step indicator */}
            <div className="reg-steps">
              {([1, 2] as const).map((s) => {
                const done = s < step
                const active = s === step
                const cls = done ? 'done' : active ? 'active' : 'idle'
                return (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div className={`reg-step-dot ${cls}`}>
                      {done ? <Check size={13} /> : s}
                    </div>
                    <span className={`reg-step-lbl ${cls}`}>
                      {s === 1 ? 'Data Akun' : 'Profil'}
                    </span>
                    {s < 2 && (
                      <div className={`reg-step-line ${done ? 'done' : 'idle'}`} />
                    )}
                  </div>
                )
              })}
            </div>

            <h1 className="reg-h1">
              {step === 1 ? 'Buat akun baru' : 'Lengkapi profilmu'}
            </h1>
            <p className="reg-sub">
              {step === 1
                ? 'Isi data akun untuk memulai'
                : 'Informasi opsional, bisa dilengkapi nanti'}
            </p>

            <div className="reg-slide-wrap">
              <div className={`reg-slide ${animating ? (slideDir === 'forward' ? 'animating-fwd' : 'animating-back') : 'visible'}`}>

                {/* ════ STEP 1 ════ */}
                {step === 1 && (
                  <form onSubmit={form1.handleSubmit(handleStep1Submit)} noValidate>

                    {/* Name */}
                    <div className="field">
                      <label className="field-label" htmlFor="name">Nama Lengkap</label>
                      <input
                        id="name" type="text" autoComplete="name"
                        placeholder="Budi Santoso"
                        className={`field-input ${form1.formState.errors.name ? 'err' : ''}`}
                        {...form1.register('name')}
                      />
                      {form1.formState.errors.name && (
                        <p className="field-error">{form1.formState.errors.name.message}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="field">
                      <label className="field-label" htmlFor="email">Alamat Email</label>
                      <input
                        id="email" type="email" autoComplete="email"
                        placeholder="budi@email.com"
                        className={`field-input ${form1.formState.errors.email || emailError ? 'err' : ''}`}
                        {...form1.register('email', {
                          onChange: () => { if (emailError) setEmailError(false) },
                        })}
                      />
                      {form1.formState.errors.email && (
                        <p className="field-error">{form1.formState.errors.email.message}</p>
                      )}
                    </div>

                    {/* Password */}
                    <div className="field">
                      <label className="field-label" htmlFor="password">Password</label>
                      <div className="field-wrap">
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Min. 8 karakter"
                          className={`field-input pr ${form1.formState.errors.password ? 'err' : ''}`}
                          {...form1.register('password')}
                        />
                        <button type="button" className="field-toggle"
                          aria-label={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                          onClick={() => setShowPassword((v) => !v)}>
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                      {watchPassword && (
                        <>
                          <div className="strength-bars">
                            {[1,2,3,4,5].map((i) => (
                              <div key={i} className="strength-bar"
                                style={{ background: i <= strength.score ? strength.color : undefined }} />
                            ))}
                          </div>
                          <p className="strength-lbl" style={{ color: strength.color }}>{strength.label}</p>
                        </>
                      )}
                      {form1.formState.errors.password && (
                        <p className="field-error">{form1.formState.errors.password.message}</p>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="field">
                      <label className="field-label" htmlFor="confirmPassword">Konfirmasi Password</label>
                      <div className="field-wrap">
                        <input
                          id="confirmPassword"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Ulangi password"
                          className={`field-input pr2 ${
                            form1.formState.errors.confirmPassword ? 'err'
                            : watchConfirm && watchConfirm === watchPassword ? 'ok' : ''
                          }`}
                          {...form1.register('confirmPassword')}
                        />
                        <div style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          {watchConfirm && watchConfirm === watchPassword && !form1.formState.errors.confirmPassword && (
                            <Check size={14} style={{ color: 'var(--teal-400)' }} />
                          )}
                          <button type="button" className="field-toggle"
                            style={{ position: 'static', transform: 'none' }}
                            onClick={() => setShowConfirm((v) => !v)}>
                            {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </div>
                      </div>
                      {form1.formState.errors.confirmPassword && (
                        <p className="field-error">{form1.formState.errors.confirmPassword.message}</p>
                      )}
                    </div>

                    {/* Terms */}
                    <div className="field" style={{ marginBottom: '1.375rem' }}>
                      <div className="checkbox-row">
                        <input type="checkbox" id="agree" className="reg-cb"
                          checked={agreeChecked}
                          onChange={(e) => {
                            setAgreeChecked(e.target.checked)
                            form1.setValue('agree', e.target.checked ? true : (undefined as unknown as true), { shouldValidate: true })
                          }}
                        />
                        <label htmlFor="agree" className="cb-label">
                          Saya menyetujui{' '}
                          <a href="/syarat-ketentuan" target="_blank" rel="noopener noreferrer" className="cb-link">
                            Syarat & Ketentuan
                          </a>{' '}
                          dan{' '}
                          <a href="/kebijakan-privasi" target="_blank" rel="noopener noreferrer" className="cb-link">
                            Kebijakan Privasi
                          </a>
                        </label>
                      </div>
                      {form1.formState.errors.agree && (
                        <p className="field-error">{form1.formState.errors.agree.message}</p>
                      )}
                    </div>

                    <button type="submit" className="btn-primary">
                      Lanjutkan
                      <ArrowRight size={17} />
                    </button>
                  </form>
                )}

                {/* ════ STEP 2 ════ */}
                {step === 2 && (
                  <form onSubmit={form2.handleSubmit(submitRegister)} noValidate>

                    <button type="button" className="back-btn" onClick={() => goToStep(1, 'back')}>
                      <ChevronLeft size={15} />
                      Kembali
                    </button>

                    {/* Phone */}
                    <div className="field">
                      <label className="field-label" htmlFor="phone">
                        No. Telepon
                        <span className="field-opt">(opsional)</span>
                      </label>
                      <input
                        id="phone" type="tel" autoComplete="tel"
                        placeholder="08123456789"
                        className={`field-input ${form2.formState.errors.phone ? 'err' : ''}`}
                        {...form2.register('phone')}
                      />
                      {form2.formState.errors.phone
                        ? <p className="field-error">{form2.formState.errors.phone.message}</p>
                        : <p className="field-hint">Format: 08xx atau +62xx</p>
                      }
                    </div>

                    {/* City */}
                    <div className="field">
                      <label className="field-label" htmlFor="city">
                        Kota Domisili
                        <span className="field-opt">(opsional)</span>
                      </label>
                      <div className="field-wrap">
                        <select id="city" className="field-select" {...form2.register('city')}>
                          <option value="">Pilih kota</option>
                          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <span className="field-select-arrow">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    {/* Referral */}
                    <div className="field">
                      <label className="field-label" htmlFor="referralCode">
                        Kode Referral
                        <span className="field-opt">(opsional)</span>
                      </label>
                      <input
                        id="referralCode" type="text"
                        placeholder="Masukkan kode referral"
                        className="field-input"
                        style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}
                        {...form2.register('referralCode')}
                      />
                    </div>

                    <div className="info-box">
                      💡 Profil yang lengkap membantu kami menampilkan workspace yang paling relevan untukmu.
                    </div>

                    <button type="submit" className="btn-primary" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 size={17} style={{ animation: 'spin 0.8s linear infinite' }} />
                          Mendaftar…
                        </>
                      ) : 'Daftar Sekarang'}
                    </button>

                    <button type="button" className="btn-secondary" disabled={isLoading} onClick={handleSkip}>
                      Lewati, daftar langsung →
                    </button>
                  </form>
                )}

              </div>
            </div>

            <p className="login-row">
              Sudah punya akun?{' '}
              <Link href="/login" className="login-link">Masuk sekarang</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Validasi nomor telepon Indonesia: +62xxxxxxxxxx atau 08xxxxxxxxxx */
const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// ---------------------------------------------------------------------------
// Step 1: Detail Pemesan
// ---------------------------------------------------------------------------

export const step1Schema = z.object({
  bookerName: z
    .string()
    .min(1, 'Nama lengkap wajib diisi')
    .min(3, 'Nama minimal 3 karakter')
    .max(100, 'Nama terlalu panjang'),

  bookerEmail: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid'),

  bookerPhone: z
    .string()
    .min(1, 'Nomor telepon wajib diisi')
    .regex(phoneRegex, 'Format nomor HP Indonesia tidak valid (contoh: 081234567890)'),

  notes: z
    .string()
    .max(500, 'Catatan maksimal 500 karakter')
    .optional()
    .or(z.literal('')),

  agreeToTerms: z
    .boolean()
    .refine((val) => val === true, {
      message: 'Anda harus menyetujui syarat & ketentuan untuk melanjutkan',
    }),
});

export type Step1FormValues = z.infer<typeof step1Schema>;

// ---------------------------------------------------------------------------
// Step 2: Pembayaran
// ---------------------------------------------------------------------------

export const BANK_OPTIONS = ['bca', 'bni', 'mandiri', 'bri'] as const;
export type BankOption = (typeof BANK_OPTIONS)[number];

export const step2Schema = z.object({
  paymentMethod: z
    .literal('bank_transfer', {
      message: 'Pilih metode pembayaran',
    }),

  bankName: z.enum(BANK_OPTIONS, {
    message: 'Pilih bank tujuan transfer',
  }),

  transferDate: z
    .string()
    .min(1, 'Tanggal transfer wajib diisi')
    .refine(
      (val) => {
        const date = new Date(val);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return date <= today;
      },
      { message: 'Tanggal transfer tidak boleh di masa depan' }
    ),

  paymentProof: z
    .custom<File>((val) => val instanceof File, {
      message: 'Bukti transfer wajib diunggah',
    })
    .refine((file: File) => file.size <= MAX_FILE_SIZE_BYTES, {
      message: 'Ukuran file maksimal 2 MB',
    })
    .refine(
      (file: File) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      { message: 'Format file harus JPG, PNG, atau WebP' }
    ),
});

export type Step2FormValues = z.infer<typeof step2Schema>;

// ---------------------------------------------------------------------------
// Bank info mapping (nomor rekening display)
// ---------------------------------------------------------------------------

export interface BankInfo {
  name: string;
  shortName: BankOption;
  accountNumber: string;
  accountHolder: string;
  logo: string; // emoji atau path ikon
  color: string;
}

export const BANK_INFO: Record<BankOption, BankInfo> = {
  bca: {
    name: 'Bank Central Asia',
    shortName: 'bca',
    accountNumber: '8765 4321 0000',
    accountHolder: 'PT WorkSpace.id Indonesia',
    logo: '🏦',
    color: '#006CB7',
  },
  bni: {
    name: 'Bank Negara Indonesia',
    shortName: 'bni',
    accountNumber: '9876 5432 10',
    accountHolder: 'PT WorkSpace.id Indonesia',
    logo: '🏛️',
    color: '#F05A28',
  },
  mandiri: {
    name: 'Bank Mandiri',
    shortName: 'mandiri',
    accountNumber: '1234 5678 9012 345',
    accountHolder: 'PT WorkSpace.id Indonesia',
    logo: '💛',
    color: '#003D6B',
  },
  bri: {
    name: 'Bank Rakyat Indonesia',
    shortName: 'bri',
    accountNumber: '0123 4567 8901 234',
    accountHolder: 'PT WorkSpace.id Indonesia',
    logo: '🟦',
    color: '#00529C',
  },
};
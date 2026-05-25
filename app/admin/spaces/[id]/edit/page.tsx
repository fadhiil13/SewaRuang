'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod-v4';
import { z } from 'zod';
import Link from 'next/link';
import {
  ArrowLeft, Save, Loader2, Info,
  DollarSign, Wrench, ImageIcon, TrendingDown,
} from 'lucide-react';

import {
  useAdminSpace, useCreateSpace,
  useUpdateSpace, useUploadSpaceImages,
} from '@/hooks/useAdminSpaces';
import { ImageUploadZone } from '@/components/admin/ImageUploadZone';
import {
  generateSlug, savingsPercent,
  INDONESIAN_CITIES, ALL_FACILITIES, TYPE_LABEL,
} from '@/lib/utils';
import { cn } from '@/lib/utils';
import { WorkspaceType } from '@/types';

// ── Zod Schema ────────────────────────────────────────
const spaceSchema = z.object({
  name: z.string().min(3, 'Minimal 3 karakter'),
  slug: z.string().min(3, 'Minimal 3 karakter').regex(/^[a-z0-9-]+$/, 'Hanya huruf kecil, angka, dan -'),
  description: z.string().min(20, 'Deskripsi minimal 20 karakter'),
  city: z.string().min(1, 'Pilih kota'),
  address: z.string().min(5, 'Alamat terlalu pendek'),
  lat: z.preprocess(
    (val) => (val === '' || val == null ? undefined : Number(val)),
    z.number().optional()
  ),
  lng: z.preprocess(
    (val) => (val === '' || val == null ? undefined : Number(val)),
    z.number().optional()
  ),
  capacity: z.preprocess(
    (val) => (val === '' || val == null ? undefined : Number(val)),
    z.number({ message: 'Kapasitas harus angka' }).min(1, 'Minimal 1 orang')
  ),
  type: z.enum(['meeting_room', 'private_office', 'coworking', 'event_space']),
  isActive: z.boolean(),
  pricing: z.object({
    daily: z.preprocess((v) => Number(v), z.number().min(0)),
    weekly: z.preprocess((v) => Number(v), z.number().min(0)),
    monthly: z.preprocess((v) => Number(v), z.number().min(0)),
    yearly: z.preprocess((v) => Number(v), z.number().min(0)),
  }),
  facilities: z.array(z.string()),
});

type SpaceFormData = z.infer<typeof spaceSchema>;

// ── Helpers ───────────────────────────────────────────
function Section({
  icon: Icon, title, subtitle, children,
}: {
  icon: React.ElementType; title: string;
  subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-amber-50 p-2">
          <Icon size={18} className="text-amber-600" />
        </div>
        <div>
          <h2 className="font-semibold text-stone-800">{title}</h2>
          {subtitle && <p className="text-xs text-stone-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({
  label, error, required, children,
}: {
  label: string; error?: string;
  required?: boolean; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none ' +
  'focus:border-amber-400 focus:ring-2 focus:ring-amber-100 ' +
  'disabled:bg-stone-50 disabled:text-stone-400';

// ── Page ──────────────────────────────────────────────
export default function SpaceEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === 'new';

  const { data: existing, isLoading } = useAdminSpace(isNew ? '' : params.id);
  const createSpace = useCreateSpace();
  const updateSpace = useUpdateSpace();
  const uploadImages = useUploadSpaceImages();

  const [newImages, setNewImages] = useState<File[]>([]);
  const [customFacility, setCustomFacility] = useState('');
  const [savedId, setSavedId] = useState('');

  const {
    register, handleSubmit, control,
    watch, setValue, reset,
    formState: { errors },
  } = useForm<SpaceFormData>({
    resolver: zodResolver(spaceSchema),
    defaultValues: {
      name: '', slug: '', description: '',
      city: '', address: '',
      capacity: 1, type: 'coworking', isActive: true,
      pricing: { daily: 0, weekly: 0, monthly: 0, yearly: 0 },
      facilities: [],
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        slug: existing.slug,
        description: existing.description,
        city: existing.city,
        address: existing.address,
        lat: existing.lat,
        lng: existing.lng,
        capacity: existing.capacity,
        type: existing.type,
        isActive: existing.isActive,
        pricing: existing.pricing,
        facilities: existing.facilities,
      });
      setSavedId(existing.id);
    }
  }, [existing, reset]);

  // Auto-slug hanya saat tambah baru
  const nameValue = watch('name');
  useEffect(() => {
    if (isNew) {
      setValue('slug', generateSlug(nameValue), { shouldValidate: false });
    }
  }, [nameValue, isNew, setValue]);

  const pricingValues = watch('pricing');
  const savings = {
    weekly: savingsPercent(pricingValues.daily, pricingValues.weekly, 7),
    monthly: savingsPercent(pricingValues.daily, pricingValues.monthly, 30),
    yearly: savingsPercent(pricingValues.daily, pricingValues.yearly, 365),
  };

  async function onSubmit(data: SpaceFormData) {
    try {
      let spaceId = savedId;
      if (isNew) {
        const created = await createSpace.mutateAsync(data);
        spaceId = created.id;
        setSavedId(created.id);
      } else {
        await updateSpace.mutateAsync({ id: params.id, payload: data });
        spaceId = params.id;
      }
      if (newImages.length > 0 && spaceId) {
        await uploadImages.mutateAsync({ id: spaceId, files: newImages });
        setNewImages([]);
      }
      if (isNew) router.push('/admin/spaces');
    } catch {
      // error ditangani mutation (toast)
    }
  }

  const isPending = createSpace.isPending || updateSpace.isPending || uploadImages.isPending;

  if (!isNew && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-amber-500" size={32} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/spaces"
            className="rounded-xl border border-stone-200 p-2 text-stone-500 hover:bg-stone-100"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-stone-800">
              {isNew ? 'Tambah Space Baru' : `Edit: ${existing?.name}`}
            </h1>
            <p className="text-sm text-stone-400">
              {isNew ? 'Isi semua informasi space' : 'Perbarui informasi space'}
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-600 disabled:opacity-60"
        >
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isNew ? 'Simpan Space' : 'Update Space'}
        </button>
      </div>

      {/* ── SECTION 1: Info Dasar ── */}
      <Section icon={Info} title="Informasi Dasar" subtitle="Detail utama working space">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Space" error={errors.name?.message} required>
            <input {...register('name')} className={inputClass} placeholder="WorkHub Central" />
          </Field>

          <Field label="Slug (URL)" error={errors.slug?.message} required>
            <input {...register('slug')} className={inputClass} placeholder="workhub-central" />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Deskripsi" error={errors.description?.message} required>
              <textarea
                {...register('description')}
                rows={4}
                className={inputClass + ' resize-none'}
                placeholder="Deskripsikan keunggulan dan fasilitas space ini..."
              />
            </Field>
          </div>

          <Field label="Kota" error={errors.city?.message} required>
            <select {...register('city')} className={inputClass}>
              <option value="">Pilih Kota</option>
              {INDONESIAN_CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Tipe Space" error={errors.type?.message} required>
            <select {...register('type')} className={inputClass}>
              {(Object.entries(TYPE_LABEL) as [WorkspaceType, string][]).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>

          <div className="sm:col-span-2">
            <Field label="Alamat Lengkap" error={errors.address?.message} required>
              <input
                {...register('address')}
                className={inputClass}
                placeholder="Jl. Sudirman No. 1, Jakarta Pusat"
              />
            </Field>
          </div>

          <Field label="Latitude" error={errors.lat?.message}>
            <input
              type="number" step="any"
              {...register('lat')}
              className={inputClass}
              placeholder="-6.2088"
            />
          </Field>

          <Field label="Longitude" error={errors.lng?.message}>
            <input
              type="number" step="any"
              {...register('lng')}
              className={inputClass}
              placeholder="106.8456"
            />
          </Field>

          <Field label="Kapasitas (orang)" error={errors.capacity?.message} required>
            <input
              type="number" min={1}
              {...register('capacity')}
              className={inputClass}
            />
          </Field>

          <Field label="Status">
            <div className="flex items-center gap-3 pt-2">
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <button
                    type="button"
                    onClick={() => field.onChange(!field.value)}
                    className={cn(
                      'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                      field.value ? 'bg-green-500' : 'bg-stone-300'
                    )}
                  >
                    <span className={cn(
                      'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                      field.value ? 'translate-x-6' : 'translate-x-1'
                    )} />
                  </button>
                )}
              />
              <span className="text-sm text-stone-600">
                {watch('isActive') ? 'Space Aktif & Bisa Dibooking' : 'Space Nonaktif'}
              </span>
            </div>
          </Field>
        </div>
      </Section>

      {/* ── SECTION 2: Harga ── */}
      <Section icon={DollarSign} title="Harga Sewa" subtitle="Atur harga untuk setiap paket durasi">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {([
            { key: 'daily',   label: 'Harga Harian',   suffix: '/ hari',   savingsDays: 0 },
            { key: 'weekly',  label: 'Harga Mingguan', suffix: '/ minggu', savingsDays: 7 },
            { key: 'monthly', label: 'Harga Bulanan',  suffix: '/ bulan',  savingsDays: 30 },
            { key: 'yearly',  label: 'Harga Tahunan',  suffix: '/ tahun',  savingsDays: 365 },
          ] as const).map(({ key, label, suffix, savingsDays }) => {
            const pct = savingsDays > 0 ? savings[key as keyof typeof savings] : null;
            return (
              <div key={key} className="rounded-xl border border-stone-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {label}
                </p>
                <div className="relative mt-2">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-400">
                    Rp
                  </span>
                  <input
                    type="number" min={0}
                    {...register(`pricing.${key}`)}
                    className="w-full rounded-lg border border-stone-200 py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:border-amber-400"
                    placeholder="0"
                  />
                </div>
                <p className="mt-1.5 text-xs text-stone-400">{suffix}</p>
                {pct !== null && pct > 0 && (
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5">
                    <TrendingDown size={10} className="text-green-600" />
                    <span className="text-[10px] font-semibold text-green-700">
                      Hemat {pct}% vs harian
                    </span>
                  </div>
                )}
                {pct !== null && pct <= 0 && pricingValues.daily > 0 && (
                  <p className="mt-2 text-[10px] text-amber-500">⚠ Lebih mahal dari harga harian</p>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* ── SECTION 3: Fasilitas ── */}
      <Section icon={Wrench} title="Fasilitas" subtitle="Pilih fasilitas yang tersedia di space ini">
        <Controller
          name="facilities"
          control={control}
          render={({ field }) => (
            <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {ALL_FACILITIES.map((f) => {
                  const checked = field.value.includes(f);
                  return (
                    <label
                      key={f}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-all',
                        checked
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          field.onChange(
                            checked
                              ? field.value.filter((x) => x !== f)
                              : [...field.value, f]
                          )
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      {f}
                    </label>
                  );
                })}
              </div>

              {/* Custom facility input */}
              <div className="mt-4 flex gap-2">
                <input
                  value={customFacility}
                  onChange={(e) => setCustomFacility(e.target.value)}
                  placeholder="Tambah fasilitas kustom..."
                  className={inputClass + ' flex-1'}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customFacility.trim();
                      if (val && !field.value.includes(val)) {
                        field.onChange([...field.value, val]);
                        setCustomFacility('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customFacility.trim();
                    if (val && !field.value.includes(val)) {
                      field.onChange([...field.value, val]);
                      setCustomFacility('');
                    }
                  }}
                  className="rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-200"
                >
                  Tambah
                </button>
              </div>

              {/* Custom tags */}
              {field.value.filter((f) => !ALL_FACILITIES.includes(f)).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {field.value
                    .filter((f) => !ALL_FACILITIES.includes(f))
                    .map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
                      >
                        {f}
                        <button
                          type="button"
                          onClick={() => field.onChange(field.value.filter((x) => x !== f))}
                          className="text-amber-600 hover:text-amber-900"
                        >×</button>
                      </span>
                    ))}
                </div>
              )}

              <p className="mt-3 text-xs text-stone-400">
                {field.value.length} fasilitas dipilih
              </p>
            </>
          )}
        />
      </Section>

      {/* ── SECTION 4: Foto ── */}
      <Section icon={ImageIcon} title="Foto Space" subtitle="Upload hingga 10 foto, maks. 5MB per foto">
        <ImageUploadZone
          existingImages={existing?.images ?? []}
          onImagesChange={setNewImages}
          onRemoveExisting={() => {}}
          maxFiles={10}
          maxSizeMB={5}
          isUploading={uploadImages.isPending}
        />
      </Section>

    </form>
  );
}
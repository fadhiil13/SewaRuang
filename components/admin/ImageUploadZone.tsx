'use client';
// =====================================================
// src/components/admin/ImageUploadZone.tsx
// Drag & drop image upload with preview grid
// =====================================================
import { useState, useRef, useCallback } from 'react';
import { Upload, X, ImagePlus, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ImageUploadZoneProps {
  existingImages?: string[];
  onImagesChange?: (files: File[]) => void;
  onRemoveExisting?: (url: string) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  isUploading?: boolean;
}

interface PreviewFile {
  id: string;
  file: File;
  url: string;
}

export function ImageUploadZone({
  existingImages = [],
  onImagesChange,
  onRemoveExisting,
  maxFiles = 10,
  maxSizeMB = 5,
  isUploading,
}: ImageUploadZoneProps) {
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalImages = existingImages.length + previews.length;
  const remaining = maxFiles - totalImages;

  function processFiles(fileList: FileList | null) {
    if (!fileList) return;
    const files = Array.from(fileList);

    const validFiles: File[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} bukan file gambar`);
        continue;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error(`${file.name} melebihi ${maxSizeMB}MB`);
        continue;
      }
      if (validFiles.length + totalImages >= maxFiles) {
        toast.error(`Maksimal ${maxFiles} foto`);
        break;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    const newPreviews: PreviewFile[] = validFiles.map((file) => ({
      id: Math.random().toString(36).slice(2),
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviews((prev) => {
      const updated = [...prev, ...newPreviews];
      onImagesChange?.(updated.map((p) => p.file));
      return updated;
    });
  }

  function removePreview(id: string) {
    setPreviews((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const updated = prev.filter((p) => p.id !== id);
      onImagesChange?.(updated.map((p) => p.file));
      return updated;
    });
  }

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      processFiles(e.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [totalImages]
  );

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        className={cn(
          'relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-200',
          isDragging
            ? 'border-amber-400 bg-amber-50 scale-[1.01]'
            : 'border-stone-300 bg-stone-50 hover:border-amber-400 hover:bg-amber-50/50',
          remaining <= 0 && 'pointer-events-none opacity-50'
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => processFiles(e.target.files)}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-amber-600">
            <Loader2 size={32} className="animate-spin" />
            <p className="text-sm font-medium">Mengupload...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-stone-500">
            <div className="rounded-full bg-white p-3 shadow-sm">
              {isDragging ? (
                <Upload size={24} className="text-amber-500" />
              ) : (
                <ImagePlus size={24} className="text-stone-400" />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-stone-700">
                {isDragging ? 'Lepaskan file di sini' : 'Drag & drop foto di sini'}
              </p>
              <p className="mt-0.5 text-xs text-stone-400">
                atau klik untuk pilih • maks. {maxSizeMB}MB per foto •{' '}
                {remaining} slot tersisa
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Image Grid */}
      {(existingImages.length > 0 || previews.length > 0) && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {/* Existing from server */}
          {existingImages.map((url) => (
            <div
              key={url}
              className="group relative aspect-square overflow-hidden rounded-lg border border-stone-200 bg-stone-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="workspace"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/30" />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveExisting(url);
                  }}
                  className="absolute right-1.5 top-1.5 rounded-full bg-red-500 p-1 text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100"
                >
                  <X size={12} />
                </button>
              )}
              <span className="absolute bottom-1 left-1 rounded bg-black/50 px-1 py-0.5 text-[10px] text-white">
                Tersimpan
              </span>
            </div>
          ))}

          {/* New previews */}
          {previews.map((preview, idx) => (
            <div
              key={preview.id}
              className="group relative aspect-square overflow-hidden rounded-lg border border-amber-200 bg-stone-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.url}
                alt={`preview-${idx}`}
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/30" />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removePreview(preview.id);
                }}
                className="absolute right-1.5 top-1.5 rounded-full bg-red-500 p-1 text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100"
              >
                <X size={12} />
              </button>
              <span className="absolute bottom-1 left-1 rounded bg-amber-500/80 px-1 py-0.5 text-[10px] text-white">
                Baru
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
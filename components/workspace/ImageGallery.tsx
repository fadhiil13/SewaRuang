'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  images: string[];
  name: string;
}

export default function ImageGallery({ images, name }: Props) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const main = images[0] ?? '/placeholder-space.jpg';
  const thumbs = images.slice(1, 4);
  const remaining = images.length - 4;

  function prev() {
    setLightbox((i) => (i === null ? 0 : (i - 1 + images.length) % images.length));
  }
  function next() {
    setLightbox((i) => (i === null ? 0 : (i + 1) % images.length));
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5 h-[420px]">
        {/* Main image */}
        <div
          className="col-span-2 relative rounded-2xl overflow-hidden cursor-pointer group"
          onClick={() => setLightbox(0)}
        >
          <Image
            src={main}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 1280px) 60vw, 800px"
            priority
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>

        {/* Thumbnails */}
        <div className="grid grid-rows-2 gap-2.5">
          {thumbs.map((img, idx) => (
            <div
              key={idx}
              className="relative rounded-2xl overflow-hidden cursor-pointer group"
              onClick={() => setLightbox(idx + 1)}
            >
              <Image
                src={img}
                alt={`${name} foto ${idx + 2}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="25vw"
              />
              {idx === thumbs.length - 1 && remaining > 0 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">+{remaining}</span>
                </div>
              )}
            </div>
          ))}

          {thumbs.length < 2 && (
            <div className="rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 text-sm">
              Tidak ada foto
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 text-white bg-white/10 rounded-full p-2 hover:bg-white/20 transition-colors"
            onClick={() => setLightbox(null)}
          >
            <X size={20} />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/10 rounded-full p-2 hover:bg-white/20 transition-colors"
            onClick={(e) => { e.stopPropagation(); prev(); }}
          >
            <ChevronLeft size={24} />
          </button>
          <div
            className="relative w-[90vw] max-w-4xl h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightbox] ?? '/placeholder-space.jpg'}
              alt={`${name} ${lightbox + 1}`}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/10 rounded-full p-2 hover:bg-white/20 transition-colors"
            onClick={(e) => { e.stopPropagation(); next(); }}
          >
            <ChevronRight size={24} />
          </button>
          <div className="absolute bottom-4 text-white/60 text-sm">
            {lightbox + 1} / {images.length}
          </div>
        </div>
      )}
    </>
  );
}
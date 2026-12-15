'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ImageAsset } from '@/lib/types';
import { cl } from '@/lib/cloudinary';

/** Thumbnail row (first N images) with a keyboard-accessible lightbox over all images. */
export function ImageGallery({ images, visibleCount = 3, label }: { images: ImageAsset[]; visibleCount?: number; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  if (images.length === 0) return null;
  const shown = images.slice(0, visibleCount);
  const hidden = images.length - shown.length;

  return (
    <div className="mt-7">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {shown.map((img, i) => (
          <li key={img.publicId}>
            <button
              type="button"
              onClick={(e) => { opener.current = e.currentTarget; setActive(i); }}
              className="group block aspect-[4/3] w-full overflow-hidden border border-line bg-white transition-colors hover:border-accent"
              aria-label={`Open image ${i + 1} of ${images.length}: ${label}`}
            >
              <img src={cl(img.url, 640)} alt={img.alt || `${label}, image ${i + 1}`} loading="lazy" decoding="async" width={img.width} height={img.height} className="size-full object-contain transition-transform duration-300 group-hover:scale-[1.03]" />
            </button>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button type="button" onClick={(e) => { opener.current = e.currentTarget; setActive(visibleCount); }} className="mt-3 font-mono text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline">
          +{hidden} {hidden === 1 ? 'image' : 'images'}
        </button>
      )}
      {active !== null && (
        <Lightbox images={images} index={active} label={label} onIndex={setActive} onClose={() => { setActive(null); opener.current?.focus(); }} />
      )}
    </div>
  );
}

function Lightbox({ images, index, label, onIndex, onClose }: { images: ImageAsset[]; index: number; label: string; onIndex: (i: number) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback((d: number) => onIndex((index + d + images.length) % images.length), [index, images.length, onIndex]);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const img = images[index];
  return (
    <div role="dialog" aria-modal="true" aria-label={`${label} gallery`} className="pop fixed inset-0 z-50 flex flex-col bg-black/85 p-4 sm:p-8" onClick={onClose}>
      <div className="flex items-center justify-between pb-3 text-white">
        <p className="font-mono text-[13px]" aria-live="polite">{index + 1} / {images.length}</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close gallery" className="grid size-10 place-items-center rounded-md border border-white/30 hover:bg-white/10"><X size={20} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {images.length > 1 && (
          <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-0 z-10 grid size-11 place-items-center rounded-md bg-black/50 text-white hover:bg-black/70"><ChevronLeft /></button>
        )}
        <img src={cl(img.url, 1800)} alt={img.alt || `${label}, image ${index + 1}`} className="max-h-full max-w-full bg-white object-contain" />
        {images.length > 1 && (
          <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-0 z-10 grid size-11 place-items-center rounded-md bg-black/50 text-white hover:bg-black/70"><ChevronRight /></button>
        )}
      </div>
      {img.alt && <p className="pt-3 text-center text-sm text-white/80">{img.alt}</p>}
    </div>
  );
}

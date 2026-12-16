'use client';
import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, RefreshCw, Trash2, FileText } from 'lucide-react';
import { api, ApiRequestError } from '@/lib/api';
import type { ImageAsset } from '@/lib/types';
import { cl } from '@/lib/cloudinary';
import { useToast } from './Toast';
import { inputCls } from './ui';

const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface Props {
  label: string;
  value: ImageAsset[];
  onChange: (next: ImageAsset[]) => void;
  folder: 'profile' | 'projects' | 'thesis' | 'contact' | 'education';
  max?: number;
  hint?: string;
  error?: string;
  /** "document" mode uploads a PDF (CV) instead of images. */
  kind?: 'image' | 'document';
}

/** Multi/single image field: upload from device (click or drag-drop), preview, alt text, replace, reorder, delete. */
export function ImageUploader({ label, value, onChange, folder, max = 1, hint, error, kind = 'image' }: Props) {
  const toast = useToast();
  const id = useId();
  const addRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number>(-1);
  const sessionIds = useRef(new Set<string>());
  const [busy, setBusy] = useState(0);
  const [replacing, setReplacing] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const accept = kind === 'document' ? 'application/pdf' : IMAGE_TYPES.join(',');
  const isDoc = kind === 'document';

  function validate(file: File): string | null {
    if (isDoc ? file.type !== 'application/pdf' : !IMAGE_TYPES.includes(file.type)) return `“${file.name}” is not allowed. ${isDoc ? 'Upload a PDF.' : 'Use JPG, PNG or WebP.'}`;
    if (file.size > MAX_BYTES) return `“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB. The limit is 5 MB.`;
    return null;
  }
  async function send(file: File): Promise<ImageAsset | null> {
    const problem = validate(file);
    if (problem) { toast.error(problem); return null; }
    try {
      const path = isDoc ? '/admin/uploads/document' : '/admin/uploads/image';
      const { asset } = await api.upload<{ asset: ImageAsset }>(path, file, isDoc ? {} : { folder });
      sessionIds.current.add(asset.publicId);
      return { ...asset, alt: asset.alt ?? '' };
    } catch (e) {
      toast.error(e instanceof ApiRequestError ? e.message : 'Upload failed. Try again.');
      return null;
    }
  }
  async function addFiles(files: FileList | File[]) {
    const room = max - value.length;
    const list = Array.from(files).slice(0, Math.max(room, 0));
    if (Array.from(files).length > list.length) toast.error(`You can add up to ${max} ${max === 1 ? 'file' : 'files'} here.`);
    if (!list.length) return;
    setBusy((b) => b + list.length);
    const results = await Promise.all(list.map(async (f) => { const a = await send(f); setBusy((b) => b - 1); return a; }));
    const ok = results.filter((a): a is ImageAsset => a !== null);
    if (ok.length) onChange([...value, ...ok]);
  }
  async function replaceFile(file: File) {
    const i = replaceIndex.current;
    setReplacing(i);
    const asset = await send(file);
    setReplacing(null);
    if (!asset) return;
    const old = value[i];
    discard(old);
    onChange(value.map((v, idx) => (idx === i ? { ...asset, alt: old?.alt ?? '' } : v)));
    // The previous file is removed from Cloudinary when the form is saved.
  }
  /** Unsaved uploads that get replaced or removed are deleted straight away so nothing is orphaned. */
  function discard(a?: ImageAsset) {
    if (!a || !sessionIds.current.has(a.publicId)) return;
    sessionIds.current.delete(a.publicId);
    api.del('/admin/uploads', { publicId: a.publicId, resourceType: a.resourceType }).catch(() => undefined);
  }
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const canAdd = value.length < max;
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-ink" id={`${id}-label`}>{label} {max > 1 && <span className="font-normal text-muted">({value.length}/{max})</span>}</p>
      <ul className="grid gap-3 sm:grid-cols-2" aria-labelledby={`${id}-label`}>
        {value.map((img, i) => (
          <li key={img.publicId} className="overflow-hidden rounded-md border border-line bg-bg">
            <div className="relative grid aspect-[4/3] place-items-center bg-white">
              {isDoc ? (
                <a href={img.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-ink-soft hover:text-accent"><FileText size={40} /><span className="text-[13px] underline">Open PDF</span></a>
              ) : (
                <img src={cl(img.url, 500)} alt={img.alt || `${label} preview`} className="size-full object-contain" />
              )}
              {replacing === i && <div className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="animate-spin text-ink" /></div>}
            </div>
            <div className="space-y-2 p-2.5">
              {!isDoc && <input aria-label={`Alt text for image ${i + 1}`} placeholder="Describe the image (alt text)" value={img.alt ?? ''} maxLength={200} onChange={(e) => onChange(value.map((v, idx) => (idx === i ? { ...v, alt: e.target.value } : v)))} className={`${inputCls()} !py-1.5 !text-[13px]`} />}
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => { replaceIndex.current = i; replaceRef.current?.click(); }} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-[12.5px] text-ink hover:border-accent"><RefreshCw size={13} /> Replace</button>
                {max > 1 && (
                  <>
                    <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-md border border-line bg-surface text-ink hover:border-accent disabled:opacity-40"><ArrowLeft size={14} /></button>
                    <button type="button" aria-label="Move later" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-md border border-line bg-surface text-ink hover:border-accent disabled:opacity-40"><ArrowRight size={14} /></button>
                  </>
                )}
                <button type="button" aria-label={`Remove ${isDoc ? 'file' : `image ${i + 1}`}`} onClick={() => { discard(img); onChange(value.filter((_, idx) => idx !== i)); }} className="ml-auto grid size-8 place-items-center rounded-md border border-line bg-surface text-red-600 hover:border-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          </li>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <li key={`busy-${i}`} className="grid aspect-[4/3] place-items-center rounded-md border border-dashed border-line bg-bg text-[13px] text-muted"><span className="flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> Uploading…</span></li>
        ))}
        {canAdd && busy === 0 && (
          <li>
            <button type="button" onClick={() => addRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); void addFiles(e.dataTransfer.files); }}
              className={`grid aspect-[4/3] w-full place-items-center rounded-md border-2 border-dashed text-[13.5px] transition-colors ${drag ? 'border-accent bg-accent-wash' : 'border-line bg-bg hover:border-accent'} ${error ? 'border-red-500' : ''}`}>
              <span className="flex flex-col items-center gap-2 px-4 text-center text-ink-soft"><ImagePlus size={26} />{isDoc ? 'Choose a PDF' : max > 1 ? 'Add images' : 'Upload image'}<span className="text-[12px] text-muted">or drag and drop · max 5 MB</span></span>
            </button>
          </li>
        )}
      </ul>
      <input ref={addRef} type="file" accept={accept} multiple={max > 1} hidden onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = ''; }} />
      <input ref={replaceRef} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void replaceFile(f); e.target.value = ''; }} />
      {hint && !error && <p className="mt-1.5 text-[12.5px] text-muted">{hint}</p>}
      {error && <p role="alert" className="mt-1.5 text-[12.5px] font-medium text-red-600">{error}</p>}
    </div>
  );
}

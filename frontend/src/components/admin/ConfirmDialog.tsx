'use client';
import { useEffect, useRef } from 'react';
import { Button } from './ui';

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', loading, onConfirm, onCancel }: { title: string; message: string; confirmLabel?: string; loading?: boolean; onConfirm: () => void; onCancel: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4" onClick={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-msg" onClick={(e) => e.stopPropagation()} className="pop w-full max-w-md rounded-lg border border-line bg-surface p-6 shadow-xl">
        <h2 id="confirm-title" className="text-[17px] font-semibold text-ink">{title}</h2>
        <p id="confirm-msg" className="mt-2 text-[14px] leading-relaxed text-ink-soft">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button ref={cancelRef} type="button" onClick={onCancel} className="h-10 rounded-md border border-line bg-surface px-4 text-[14px] font-medium text-ink hover:border-accent">Cancel</button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

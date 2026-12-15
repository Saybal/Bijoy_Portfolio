'use client';
import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Loader2, X } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink hover:brightness-95',
  secondary: 'border border-line bg-surface text-ink hover:border-accent',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-ink-soft hover:bg-bg-alt hover:text-ink',
};

export function Button({ variant = 'secondary', loading, className = '', children, disabled, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button type="button" {...rest} disabled={disabled || loading}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-[14px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}>
      {loading && <Loader2 size={15} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export const inputCls = (error?: string) =>
  `w-full rounded-md border bg-surface px-3 py-2.5 text-[14.5px] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 ${error ? 'border-red-500' : 'border-line'}`;

export function Field({ label, error, hint, required, id, children }: { label: string; error?: string; hint?: string; required?: boolean; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label} {required && <span className="text-accent" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-[12.5px] font-medium text-red-600">{error}</p>}
    </div>
  );
}

interface FieldProps { label: string; error?: string; hint?: string }
export function TextInput({ label, error, hint, required, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} id={id}>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined} className={inputCls(error)} {...rest} />
    </Field>
  );
}
export function TextArea({ label, error, hint, required, rows = 4, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} id={id}>
      <textarea id={id} rows={rows} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined} className={`${inputCls(error)} resize-y leading-relaxed`} {...rest} />
    </Field>
  );
}
export function Select({ label, error, hint, options, ...rest }: FieldProps & { options: Array<{ value: string; label: string }> } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <select id={id} className={inputCls(error)} {...rest}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    </Field>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-line'}`}>
        <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
      <label htmlFor={id} className="cursor-pointer text-[14px] leading-snug text-ink">
        {label}
        {hint && <span className="block text-[12.5px] text-muted">{hint}</span>}
      </label>
    </div>
  );
}

export function TagInput({ label, value, onChange, error, hint, placeholder = 'Type and press Enter' }: FieldProps & { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const id = useId();
  const [text, setText] = useState('');
  const add = (raw: string) => {
    const parts = raw.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
    const next = [...value];
    for (const p of parts) if (!next.includes(p)) next.push(p);
    onChange(next);
    setText('');
  };
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <div className={`flex flex-wrap gap-2 rounded-md border bg-surface p-2 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 ${error ? 'border-red-500' : 'border-line'}`}>
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1 text-[13px] text-ink">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((v) => v !== t))} className="text-muted hover:text-red-600"><X size={13} /></button>
          </span>
        ))}
        <input id={id} value={text} placeholder={value.length ? '' : placeholder} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ',') && text.trim()) { e.preventDefault(); add(text); }
            else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => text.trim() && add(text)}
          onPaste={(e) => { const t = e.clipboardData.getData('text'); if (/[\n,]/.test(t)) { e.preventDefault(); add(t); } }}
          className="min-w-[140px] flex-1 bg-transparent px-1.5 py-1 text-[14px] text-ink outline-none" />
      </div>
    </Field>
  );
}

export function Card({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div>
          <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <div role="status" className="flex items-center gap-2.5 py-10 text-[14px] text-muted"><Loader2 className="animate-spin" size={18} /> {label}…</div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-5 text-[14px] text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p className="font-medium">{message}</p>
      {onRetry && <Button className="mt-3" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

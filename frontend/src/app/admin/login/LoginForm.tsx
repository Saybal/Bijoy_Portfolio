'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiRequestError } from '@/lib/api';
import { loginSchema, zodErrors } from '@/lib/schemas';
import { Button, TextInput } from '@/components/admin/ui';

export function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) return setErrors(zodErrors(parsed.error));
    setErrors({});
    setLoading(true);
    try {
      await api.post('/auth/login', parsed.data);
      router.replace('/admin');
      router.refresh();
    } catch (err) {
      setFormError(err instanceof ApiRequestError ? err.message : 'Could not sign in. Try again.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-4 rounded-lg border border-line bg-surface p-6">
      {formError && <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2.5 text-[13.5px] font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">{formError}</p>}
      <TextInput label="Email" type="email" autoComplete="username" autoFocus value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <TextInput label="Password" type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <Button variant="primary" type="submit" loading={loading} className="w-full">Sign in</Button>
    </form>
  );
}

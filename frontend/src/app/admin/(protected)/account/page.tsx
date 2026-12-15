'use client';
import { useState } from 'react';
import { api, ApiRequestError } from '@/lib/api';
import { passwordSchema, zodErrors } from '@/lib/schemas';
import { Button, Card, TextInput } from '@/components/admin/ui';
import { useToast } from '@/components/admin/Toast';

export default function AccountAdmin() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = passwordSchema.safeParse(form);
    if (!parsed.success) return setErrors(zodErrors(parsed.error));
    setErrors({});
    setSaving(true);
    try {
      await api.post('/admin/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) {
      if (err instanceof ApiRequestError) { setErrors({ ...err.fieldErrors, ...(err.fieldErrors.newPassword ? {} : { currentPassword: err.message }) }); toast.error(err.message); }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6">
      <div><h1 className="text-[24px] font-semibold text-ink">Account</h1><p className="mt-1 text-[14px] text-muted">Change the password you use to sign in.</p></div>
      <Card title="Change password">
        <TextInput label="Current password" type="password" autoComplete="current-password" value={form.currentPassword} error={errors.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
        <TextInput label="New password" type="password" autoComplete="new-password" hint="At least 10 characters with upper-case, lower-case and a number." value={form.newPassword} error={errors.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
        <TextInput label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} error={errors.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <Button variant="primary" type="submit" loading={saving}>Update password</Button>
      </Card>
    </form>
  );
}

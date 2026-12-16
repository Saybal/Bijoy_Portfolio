'use client';
import { Plus, Trash2 } from 'lucide-react';
import { useProfile } from '@/components/admin/useProfile';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { Button, Card, ErrorState, Select, Spinner, TextArea, TextInput } from '@/components/admin/ui';
import type { SocialPlatform } from '@/lib/types';

const PLATFORMS: Array<{ value: SocialPlatform; label: string }> = [
  { value: 'linkedin', label: 'LinkedIn' }, { value: 'facebook', label: 'Facebook' }, { value: 'github', label: 'GitHub' },
  { value: 'instagram', label: 'Instagram' }, { value: 'x', label: 'X (Twitter)' }, { value: 'youtube', label: 'YouTube' },
  { value: 'website', label: 'Website' }, { value: 'other', label: 'Other' },
];

export default function ContactAdmin() {
  const { profile: p, patch, errors, error, saving, saveContact, reload } = useProfile();
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!p) return <Spinner />;
  const contact = (c: Partial<typeof p.contact>) => patch((x) => ({ ...x, contact: { ...x.contact, ...c } }));
  const setSocial = (i: number, s: Partial<(typeof p.socials)[number]>) => patch((x) => ({ ...x, socials: x.socials.map((v, j) => (j === i ? { ...v, ...s } : v)) }));
  const errorList = Object.entries(errors);

  return (
    <form className="space-y-6" noValidate onSubmit={(e) => { e.preventDefault(); void saveContact(); }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-[24px] font-semibold text-ink">Contact & links</h1><p className="mt-1 text-[14px] text-muted">Your contact details, social profiles and downloadable CV.</p></div>
        <Button variant="primary" type="submit" loading={saving}>Save changes</Button>
      </div>

      {errorList.length > 0 && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-[13.5px] text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-medium">Could not save changes:</p>
          <ul className="mt-1 list-disc pl-5">
            {errorList.map(([path, msg]) => <li key={path}>{msg}</li>)}
          </ul>
        </div>
      )}

      <Card title="Contact section">
        <TextInput label="Headline" value={p.contact.headline} error={errors['contact.headline']} onChange={(e) => contact({ headline: e.target.value })} />
        <TextArea label="Message" rows={2} value={p.contact.blurb} error={errors['contact.blurb']} onChange={(e) => contact({ blurb: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Location" value={p.contact.location} error={errors['contact.location']} onChange={(e) => contact({ location: e.target.value })} />
          <TextInput label="Email" type="email" hint="Powers the “Email me” and “Copy address” buttons." value={p.contact.email} error={errors['contact.email']} onChange={(e) => contact({ email: e.target.value })} />
        </div>
        <div className="max-w-xs"><ImageUploader label="Contact photo" folder="contact" value={p.contact.image ? [p.contact.image] : []} error={errors['contact.image']} onChange={(v) => contact({ image: v[0] ?? null })} /></div>
      </Card>

      <Card title="Full address" description="Your complete postal address. Leave it empty to hide it on the site.">
        <TextArea
          label="Address"
          rows={3}
          placeholder={'Street and number\nSuburb, State Postcode\nCountry'}
          hint="A new line stays a new line on the site. Maximum 500 characters."
          value={p.contact.fullAddress}
          error={errors['contact.fullAddress']}
          onChange={(e) => contact({ fullAddress: e.target.value })}
        />
      </Card>

      <Card title="Social links" description="Each link becomes a button in the contact section. LinkedIn is also linked in the footer."
        actions={<Button disabled={p.socials.length >= 10} onClick={() => patch((x) => ({ ...x, socials: [...x.socials, { label: 'LinkedIn', url: '', platform: 'linkedin' }] }))}><Plus size={15} /> Add link</Button>}>
        {p.socials.length === 0 && <p className="text-[14px] text-muted">No links yet. Add your LinkedIn or Facebook profile.</p>}
        {p.socials.map((s, i) => (
          <div key={i} className="grid items-start gap-3 sm:grid-cols-[150px_1fr_2fr_auto]">
            <Select label="Platform" value={s.platform} options={PLATFORMS} onChange={(e) => { const v = e.target.value as SocialPlatform; setSocial(i, { platform: v, label: PLATFORMS.find((o) => o.value === v)?.label ?? s.label }); }} />
            <TextInput label="Button text" value={s.label} error={errors[`socials.${i}.label`]} onChange={(e) => setSocial(i, { label: e.target.value })} />
            <TextInput label="URL" type="url" placeholder="https://…" value={s.url} error={errors[`socials.${i}.url`]} onChange={(e) => setSocial(i, { url: e.target.value })} />
            <button type="button" aria-label={`Remove link ${i + 1}`} onClick={() => patch((x) => ({ ...x, socials: x.socials.filter((_, j) => j !== i) }))} className="mt-[26px] grid size-10 place-items-center rounded-md border border-line text-red-600 hover:border-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </Card>

      <Card title="CV" description="Paste a Google Drive share link or direct PDF URL. Clicking Download CV will download it automatically.">
        <TextInput
          label="CV link (PDF / Google Drive)"
          type="url"
          placeholder="https://drive.google.com/file/d/..."
          value={p.cvUrl ?? ''}
          error={errors.cvUrl}
          onChange={(e) => patch((x) => ({ ...x, cvUrl: e.target.value, cv: null }))}
        />
      </Card>

      <div className="flex justify-end"><Button variant="primary" type="submit" loading={saving}>Save changes</Button></div>
    </form>
  );
}

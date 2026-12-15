'use client';
import { Plus, Trash2 } from 'lucide-react';
import { useProfile } from '@/components/admin/useProfile';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { Button, Card, ErrorState, Spinner, TagInput, TextArea, TextInput } from '@/components/admin/ui';

export default function ProfileAdmin() {
  const { profile: p, patch, errors, error, saving, save, reload } = useProfile();
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!p) return <Spinner />;
  const hero = (h: Partial<typeof p.hero>) => patch((x) => ({ ...x, hero: { ...x.hero, ...h } }));

  return (
    <form className="space-y-6" noValidate onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-[24px] font-semibold text-ink">Profile & hero</h1><p className="mt-1 text-[14px] text-muted">The top of the page: your name, headline, photo and key numbers, plus the About text.</p></div>
        <Button variant="primary" type="submit" loading={saving}>Save changes</Button>
      </div>

      <Card title="Hero">
        <TextInput label="Small line above your name" hint="e.g. Melbourne, VIC · Civil / Structural" value={p.hero.eyebrow} error={errors['hero.eyebrow']} onChange={(e) => hero({ eyebrow: e.target.value })} />
        <TextInput label="Name" required value={p.hero.name} error={errors['hero.name']} onChange={(e) => hero({ name: e.target.value })} />
        <TextInput label="Headline" value={p.hero.headline} error={errors['hero.headline']} onChange={(e) => hero({ headline: e.target.value })} />
        <TextArea label="Short introduction" rows={3} value={p.hero.tagline} error={errors['hero.tagline']} onChange={(e) => hero({ tagline: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput label="Primary button" required value={p.hero.primaryCtaLabel} error={errors['hero.primaryCtaLabel']} onChange={(e) => hero({ primaryCtaLabel: e.target.value })} />
          <TextInput label="CV button" required hint="Label for the Download CV button." value={p.hero.secondaryCtaLabel} error={errors['hero.secondaryCtaLabel']} onChange={(e) => hero({ secondaryCtaLabel: e.target.value })} />
          <TextInput label="Contact link" required value={p.hero.tertiaryCtaLabel} error={errors['hero.tertiaryCtaLabel']} onChange={(e) => hero({ tertiaryCtaLabel: e.target.value })} />
        </div>
        <div className="max-w-sm"><ImageUploader label="Portrait photo" folder="profile" value={p.hero.image ? [p.hero.image] : []} error={errors['hero.image']} onChange={(v) => hero({ image: v[0] ?? null })} hint="Also used as the small avatar in the top bar. Portrait orientation (4:5) works best." /></div>
      </Card>

      <Card title="Key numbers" description="Up to six figures shown in the bar under the hero."
        actions={<Button disabled={p.hero.stats.length >= 6} onClick={() => hero({ stats: [...p.hero.stats, { value: '', label: '' }] })}><Plus size={15} /> Add</Button>}>
        {p.hero.stats.length === 0 && <p className="text-[14px] text-muted">No numbers yet.</p>}
        {p.hero.stats.map((s, i) => (
          <div key={i} className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <TextInput label="Value" placeholder="5.5/7.0" value={s.value} error={errors[`hero.stats.${i}.value`]} onChange={(e) => hero({ stats: p.hero.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
            <TextInput label="Label" placeholder="GPA" value={s.label} error={errors[`hero.stats.${i}.label`]} onChange={(e) => hero({ stats: p.hero.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
            <button type="button" aria-label={`Remove number ${i + 1}`} onClick={() => hero({ stats: p.hero.stats.filter((_, j) => j !== i) })} className="mt-[26px] grid size-10 place-items-center rounded-md border border-line text-red-600 hover:border-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </Card>

      <Card title="About">
        <TextArea label="About text" rows={9} hint="Leave a blank line between paragraphs." value={p.about} error={errors.about} onChange={(e) => patch((x) => ({ ...x, about: e.target.value }))} />
      </Card>

      <Card title="Project filters" description="Order of the category buttons above the projects list. Categories used by projects but not listed here are added at the end.">
        <TagInput label="Categories" value={p.projectCategories} error={errors.projectCategories} onChange={(projectCategories) => patch((x) => ({ ...x, projectCategories }))} />
      </Card>

      <Card title="Search & browser tab">
        <TextInput label="Page title" value={p.siteTitle} error={errors.siteTitle} onChange={(e) => patch((x) => ({ ...x, siteTitle: e.target.value }))} />
        <TextArea label="Description for search results" rows={3} value={p.metaDescription} error={errors.metaDescription} onChange={(e) => patch((x) => ({ ...x, metaDescription: e.target.value }))} />
      </Card>

      <div className="flex justify-end"><Button variant="primary" type="submit" loading={saving}>Save changes</Button></div>
    </form>
  );
}

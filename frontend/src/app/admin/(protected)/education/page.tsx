'use client';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { TagInput, TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { educationSchema } from '@/lib/schemas';
import type { Education } from '@/lib/types';

type Draft = Omit<Education, '_id' | 'order'>;
const blank = (): Draft => ({ period: '', periodNote: '', degree: '', institution: '', summary: '', tags: [], collapsedTagCount: 8, published: true });

export default function EducationAdmin() {
  return (
    <ResourceManager<Education, Draft>
      title="Education" noun="education entry" resource="education" blank={blank} schema={educationSchema}
      description="Degrees and studies, newest first. Tags appear as course pills under each entry."
      toDraft={({ period, periodNote, degree, institution, summary, tags, collapsedTagCount, published }) => ({ period, periodNote, degree, institution, summary, tags, collapsedTagCount: collapsedTagCount ?? 8, published })}
      summary={(e) => ({ title: e.degree, subtitle: `${e.period} · ${e.institution}` })}
      renderForm={({ draft, set, errors }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Period" required placeholder="Feb 2017 to Jan 2023" value={draft.period} error={errors.period} onChange={(e) => set({ period: e.target.value })} />
            <TextInput label="Period note" placeholder="Expected" hint="Shown on a second line under the dates." value={draft.periodNote} error={errors.periodNote} onChange={(e) => set({ periodNote: e.target.value })} />
          </div>
          <TextInput label="Degree" required value={draft.degree} error={errors.degree} onChange={(e) => set({ degree: e.target.value })} />
          <TextInput label="Institution" required hint="Add GPA or location after a “·” if you like." value={draft.institution} error={errors.institution} onChange={(e) => set({ institution: e.target.value })} />
          <TextArea label="Details" rows={4} hint="Thesis, credits, honours. A new line starts a new line on the site." value={draft.summary} error={errors.summary} onChange={(e) => set({ summary: e.target.value })} />
          <TagInput label="Courses / tags" value={draft.tags} error={errors.tags} onChange={(tags) => set({ tags })} hint="Press Enter or comma after each one." />
          <TextInput label="Tags shown before “Show all”" type="number" min={1} max={50} value={draft.collapsedTagCount} error={errors.collapsedTagCount} onChange={(e) => set({ collapsedTagCount: Number(e.target.value) })} hint="If there are more tags than this, a “Show all” button appears." />
          <Toggle label="Visible on the site" checked={draft.published} onChange={(published) => set({ published })} />
        </>
      )}
    />
  );
}

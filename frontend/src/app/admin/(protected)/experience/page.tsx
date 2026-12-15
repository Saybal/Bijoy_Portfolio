'use client';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { experienceSchema } from '@/lib/schemas';
import type { Experience } from '@/lib/types';

type Draft = Omit<Experience, '_id' | 'order'>;
const blank = (): Draft => ({ period: '', title: '', organization: '', description: '', isSample: false, published: true });

export default function ExperienceAdmin() {
  return (
    <ResourceManager<Experience, Draft>
      title="Experience" noun="experience entry" resource="experience" blank={blank} schema={experienceSchema}
      description="Work history. Entries marked as sample get a “Sample” badge and can be hidden by visitors."
      toDraft={({ period, title, organization, description, isSample, published }) => ({ period, title, organization, description, isSample, published })}
      summary={(e) => ({ title: e.title, subtitle: `${e.period} · ${e.organization}`, badges: e.isSample ? ['Sample'] : [] })}
      renderForm={({ draft, set, errors }) => (
        <>
          <TextInput label="Job title" required value={draft.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
          <TextInput label="Organisation" required value={draft.organization} error={errors.organization} onChange={(e) => set({ organization: e.target.value })} />
          <TextInput label="Period" required placeholder="Jan 2026 to Present" value={draft.period} error={errors.period} onChange={(e) => set({ period: e.target.value })} />
          <TextArea label="Description" rows={4} value={draft.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
          <Toggle label="This is a sample entry" hint="Shows a “Sample” badge. Turn off once the details are real." checked={draft.isSample} onChange={(isSample) => set({ isSample })} />
          <Toggle label="Visible on the site" checked={draft.published} onChange={(published) => set({ published })} />
        </>
      )}
    />
  );
}

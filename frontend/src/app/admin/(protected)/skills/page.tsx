'use client';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { skillSchema } from '@/lib/schemas';
import type { Skill } from '@/lib/types';

type Draft = Omit<Skill, '_id' | 'order'>;
const blank = (): Draft => ({ title: '', description: '', isSample: false, published: true });

export default function SkillsAdmin() {
  return (
    <ResourceManager<Skill, Draft>
      title="Skills" noun="skill card" resource="skills" blank={blank} schema={skillSchema}
      description="Each card has a heading and a short comma-separated list of tools or topics."
      toDraft={({ title, description, isSample, published }) => ({ title, description, isSample, published })}
      summary={(s) => ({ title: s.title, subtitle: s.description, badges: s.isSample ? ['Sample'] : [] })}
      renderForm={({ draft, set, errors }) => (
        <>
          <TextInput label="Heading" required value={draft.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
          <TextArea label="Details" rows={3} value={draft.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
          <Toggle label="Mark as sample" hint="Highlights the card and adds a “Sample” badge." checked={draft.isSample} onChange={(isSample) => set({ isSample })} />
          <Toggle label="Visible on the site" checked={draft.published} onChange={(published) => set({ published })} />
        </>
      )}
    />
  );
}

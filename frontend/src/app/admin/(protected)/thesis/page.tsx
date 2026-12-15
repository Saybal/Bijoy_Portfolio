'use client';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { TagInput, TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { thesisSchema } from '@/lib/schemas';
import type { Thesis } from '@/lib/types';

type Draft = Omit<Thesis, '_id' | 'order'>;
const blank = (): Draft => ({ level: '', status: '', title: '', summary: '', tags: [], images: [], visibleImageCount: 3, published: true });

export default function ThesisAdmin() {
  return (
    <ResourceManager<Thesis, Draft>
      title="Thesis & research" noun="thesis" resource="thesis" blank={blank} schema={thesisSchema}
      description="Research work for each degree. Summary, tags and images are optional."
      toDraft={({ level, status, title, summary, tags, images, visibleImageCount, published }) => ({ level, status, title, summary, tags, images, visibleImageCount: visibleImageCount ?? 3, published })}
      assetsOf={(d) => d.images}
      summary={(t) => ({ title: t.title, subtitle: `${t.level}${t.status ? ` · ${t.status}` : ''} · ${t.images.length} images`, thumb: t.images[0] })}
      renderForm={({ draft, set, errors }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Level" required placeholder="Master's" value={draft.level} error={errors.level} onChange={(e) => set({ level: e.target.value })} />
            <TextInput label="Status" placeholder="Ongoing" value={draft.status} error={errors.status} onChange={(e) => set({ status: e.target.value })} />
          </div>
          <TextArea label="Title" required rows={3} value={draft.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
          <TextArea label="Summary" rows={4} value={draft.summary} error={errors.summary} onChange={(e) => set({ summary: e.target.value })} />
          <TagInput label="Keywords" hint="Shown as “Steel mesh · Welding · CAD”." value={draft.tags} error={errors.tags} onChange={(tags) => set({ tags })} />
          <ImageUploader label="Images" folder="thesis" max={20} value={draft.images} error={errors.images} onChange={(images) => set({ images })} />
          <TextInput label="Thumbnails to show" type="number" min={1} max={12} value={draft.visibleImageCount} error={errors.visibleImageCount} onChange={(e) => set({ visibleImageCount: Number(e.target.value) })} />
          <Toggle label="Visible on the site" checked={draft.published} onChange={(published) => set({ published })} />
        </>
      )}
    />
  );
}

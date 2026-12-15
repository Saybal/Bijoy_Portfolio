'use client';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { TagInput, TextArea, TextInput, Toggle } from '@/components/admin/ui';
import { projectSchema } from '@/lib/schemas';
import type { Project } from '@/lib/types';

type Draft = Omit<Project, '_id' | 'order'>;
const blank = (): Draft => ({ category: '', title: '', summary: '', tags: [], images: [], visibleImageCount: 3, published: true });

export default function ProjectsAdmin() {
  return (
    <ResourceManager<Project, Draft>
      title="Projects" noun="project" resource="projects" blank={blank} schema={projectSchema}
      description="Design projects with images. The P1, P2… numbers on the site follow this order."
      toDraft={({ category, title, summary, tags, images, visibleImageCount, published }) => ({ category, title, summary, tags, images, visibleImageCount: visibleImageCount ?? 3, published })}
      assetsOf={(d) => d.images}
      summary={(p, i) => ({ title: `P${i + 1} · ${p.title}`, subtitle: `${p.category} · ${p.images.length} ${p.images.length === 1 ? 'image' : 'images'}`, thumb: p.images[0] })}
      renderForm={({ draft, set, errors, items }) => {
        const cats = Array.from(new Set(items.map((i) => i.category)));
        return (
          <>
            <TextInput label="Title" required value={draft.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
            <div>
              <TextInput label="Category" required list="project-cats" hint="Becomes a filter button on the site. Pick an existing one or type a new one." value={draft.category} error={errors.category} onChange={(e) => set({ category: e.target.value })} />
              <datalist id="project-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <TextArea label="Summary" rows={4} value={draft.summary} error={errors.summary} onChange={(e) => set({ summary: e.target.value })} />
            <TagInput label="Standards & tools" hint="Shown as “AS 4100 · SPACE GASS”." value={draft.tags} error={errors.tags} onChange={(tags) => set({ tags })} />
            <ImageUploader label="Images" folder="projects" max={20} value={draft.images} error={errors.images} onChange={(images) => set({ images })} hint="JPG, PNG or WebP, up to 5 MB each. The first images are shown as thumbnails; the rest open in the gallery." />
            <TextInput label="Thumbnails to show" type="number" min={1} max={12} value={draft.visibleImageCount} error={errors.visibleImageCount} onChange={(e) => set({ visibleImageCount: Number(e.target.value) })} hint="Remaining images appear as “+N images”." />
            <Toggle label="Visible on the site" checked={draft.published} onChange={(published) => set({ published })} />
          </>
        );
      }}
    />
  );
}

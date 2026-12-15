'use client';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Eye, EyeOff, GripVertical, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ZodType } from 'zod';
import { api, ApiRequestError } from '@/lib/api';
import { zodErrors } from '@/lib/schemas';
import type { ImageAsset } from '@/lib/types';
import { cl } from '@/lib/cloudinary';
import { Button, ErrorState, Spinner } from './ui';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from './Toast';

interface Item { _id: string; published: boolean }
export interface FormCtx<T, D> { draft: D; set: (patch: Partial<D>) => void; errors: Record<string, string>; items: T[] }

interface Props<T extends Item, D extends { published: boolean }> {
  title: string;
  description: string;
  resource: string;
  noun: string;
  blank: () => D;
  toDraft: (item: T) => D;
  schema: ZodType;
  summary: (item: T, index: number) => { title: string; subtitle?: string; badges?: string[]; thumb?: ImageAsset };
  renderForm: (ctx: FormCtx<T, D>) => ReactNode;
  assetsOf?: (d: D) => ImageAsset[];
}

export function ResourceManager<T extends Item, D extends { published: boolean }>(props: Props<T, D>) {
  const { title, description, resource, noun, blank, toDraft, schema, summary, renderForm, assetsOf } = props;
  const toast = useToast();
  const [items, setItems] = useState<T[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [editor, setEditor] = useState<{ id: string | null; draft: D; original: ImageAsset[] } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoadError('');
    try { setItems((await api.get<{ items: T[] }>(`/admin/${resource}`)).items); }
    catch (e) { setLoadError(e instanceof ApiRequestError ? e.message : 'Could not load this section.'); }
  }, [resource]);
  useEffect(() => { void load(); }, [load]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const ids = useMemo(() => (items ?? []).map((i) => i._id), [items]);

  async function onDragEnd(e: DragEndEvent) {
    if (!items || !e.over || e.active.id === e.over.id) return;
    const prev = items;
    const next = arrayMove(items, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)));
    setItems(next);
    try { await api.put(`/admin/${resource}/reorder`, { ids: next.map((i) => i._id) }); toast.success('Order saved'); }
    catch (err) { setItems(prev); toast.error(err instanceof ApiRequestError ? err.message : 'Could not save the new order.'); }
  }

  const openNew = () => { setErrors({}); setEditor({ id: null, draft: blank(), original: [] }); };
  const openEdit = (item: T) => { const draft = toDraft(item); setErrors({}); setEditor({ id: item._id, draft, original: assetsOf?.(draft) ?? [] }); };

  /** Closing without saving: delete files uploaded in this session that no saved record uses. */
  function close() {
    if (editor && assetsOf) {
      const keep = new Set(editor.original.map((a) => a.publicId));
      for (const a of assetsOf(editor.draft)) if (!keep.has(a.publicId)) api.del('/admin/uploads', { publicId: a.publicId, resourceType: a.resourceType }).catch(() => undefined);
    }
    setEditor(null);
  }

  async function save() {
    if (!editor) return;
    const parsed = schema.safeParse(editor.draft);
    if (!parsed.success) { setErrors(zodErrors(parsed.error)); toast.error('Fix the highlighted fields and try again.'); return; }
    setSaving(true);
    try {
      const body = editor.draft;
      if (editor.id) await api.put(`/admin/${resource}/${editor.id}`, body);
      else await api.post(`/admin/${resource}`, body);
      toast.success(editor.id ? `${cap(noun)} updated` : `${cap(noun)} added`);
      setEditor(null);
      await load();
    } catch (e) {
      if (e instanceof ApiRequestError) { setErrors(e.fieldErrors); toast.error(e.message); }
      else toast.error('Could not save. Try again.');
    } finally { setSaving(false); }
  }

  async function togglePublished(item: T) {
    try { await api.put(`/admin/${resource}/${item._id}`, { ...toDraft(item), published: !item.published }); toast.success(item.published ? `${cap(noun)} hidden from the site` : `${cap(noun)} is now visible`); await load(); }
    catch (e) { toast.error(e instanceof ApiRequestError ? e.message : 'Could not update visibility.'); }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try { await api.del(`/admin/${resource}/${toDelete._id}`); toast.success(`${cap(noun)} deleted`); setToDelete(null); await load(); }
    catch (e) { toast.error(e instanceof ApiRequestError ? e.message : 'Could not delete.'); }
    finally { setDeleting(false); }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-ink">{title}</h1>
          <p className="mt-1 max-w-xl text-[14px] text-muted">{description}</p>
        </div>
        <Button variant="primary" onClick={openNew}><Plus size={16} /> Add {noun}</Button>
      </div>

      {loadError ? <ErrorState message={loadError} onRetry={load} />
        : !items ? <Spinner />
        : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-10 text-center">
            <p className="text-[15px] font-medium text-ink">No {noun} entries yet</p>
            <p className="mt-1 text-[14px] text-muted">Add your first {noun} and it will appear on the public site.</p>
            <Button variant="primary" className="mt-4" onClick={openNew}><Plus size={16} /> Add {noun}</Button>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              <ul className="space-y-2.5">
                {items.map((item, i) => {
                  const s = summary(item, i);
                  return (
                    <Row key={item._id} id={item._id}>
                      {s.thumb && <img src={cl(s.thumb.url, 160)} alt="" className="hidden size-14 shrink-0 rounded border border-line bg-white object-contain sm:block" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-ink">{s.title}</p>
                        {s.subtitle && <p className="truncate text-[13px] text-muted">{s.subtitle}</p>}
                        {(s.badges?.length || !item.published) && (
                          <p className="mt-1 flex flex-wrap gap-1.5">
                            {!item.published && <span className="rounded bg-bg-alt px-1.5 py-0.5 text-[11px] font-medium text-muted">Hidden</span>}
                            {s.badges?.map((b) => <span key={b} className="rounded border border-line px-1.5 py-0.5 text-[11px] text-ink-soft">{b}</span>)}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <IconBtn label={item.published ? `Hide ${s.title} from the site` : `Show ${s.title} on the site`} onClick={() => togglePublished(item)}>{item.published ? <Eye size={16} /> : <EyeOff size={16} />}</IconBtn>
                        <IconBtn label={`Edit ${s.title}`} onClick={() => openEdit(item)}><Pencil size={16} /></IconBtn>
                        <IconBtn label={`Delete ${s.title}`} danger onClick={() => setToDelete(item)}><Trash2 size={16} /></IconBtn>
                      </div>
                    </Row>
                  );
                })}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      {items && items.length > 1 && <p className="mt-4 text-[12.5px] text-muted">Drag the handle to reorder. With a keyboard, focus the handle, press Space, use the arrow keys, then Space again.</p>}

      {editor && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${editor.id ? 'Edit' : 'Add'} ${noun}`}>
          <div className="absolute inset-0 bg-black/45" onClick={() => !saving && close()} />
          <div className="absolute inset-y-0 right-0 flex w-[min(760px,100%)] flex-col bg-bg shadow-2xl">
            <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-4">
              <h2 className="text-[17px] font-semibold text-ink">{editor.id ? 'Edit' : 'Add'} {noun}</h2>
              <button type="button" aria-label="Close" disabled={saving} onClick={close} className="grid size-9 place-items-center rounded-md text-ink-soft hover:bg-bg-alt"><X size={18} /></button>
            </header>
            <form className="flex-1 space-y-5 overflow-y-auto p-6" onSubmit={(e) => { e.preventDefault(); void save(); }} noValidate id="resource-form">
              {renderForm({ draft: editor.draft, set: (patch) => setEditor((ed) => (ed ? { ...ed, draft: { ...ed.draft, ...patch } } : ed)), errors, items: items ?? [] })}
            </form>
            <footer className="flex items-center justify-end gap-3 border-t border-line bg-surface px-6 py-4">
              <Button onClick={close} disabled={saving}>Cancel</Button>
              <Button variant="primary" type="submit" form="resource-form" loading={saving}>{editor.id ? 'Save changes' : `Add ${noun}`}</Button>
            </footer>
          </div>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog title={`Delete this ${noun}?`} message={`“${summary(toDelete, 0).title}” and any images attached to it will be permanently removed. This can’t be undone.`} loading={deleting} onConfirm={confirmDelete} onCancel={() => !deleting && setToDelete(null)} />
      )}
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Row({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`flex items-center gap-3 rounded-lg border border-line bg-surface p-3 ${isDragging ? 'z-10 shadow-lg ring-2 ring-accent/40' : ''}`}>
      <button type="button" aria-label="Drag to reorder" className="grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted hover:bg-bg-alt active:cursor-grabbing" {...attributes} {...listeners}><GripVertical size={18} /></button>
      {children}
    </li>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className={`grid size-9 place-items-center rounded-md hover:bg-bg-alt ${danger ? 'text-red-600' : 'text-ink-soft'}`}>{children}</button>;
}

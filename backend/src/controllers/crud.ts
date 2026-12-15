import type { Request, Response } from 'express';
import type { HydratedDocument, Model } from 'mongoose';
import type { ZodTypeAny } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { deleteAssets, removedAssets, type ImageAsset } from '../utils/assets.js';
import { reorderSchema } from '../validators/schemas.js';

interface CrudConfig {
  model: Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  schema: ZodTypeAny;
  /** Pull every Cloudinary asset out of a document so removed ones can be cleaned up. */
  assets?: (doc: Record<string, unknown>) => ImageAsset[];
}

type AnyDoc = HydratedDocument<Record<string, unknown>>;

const toPlain = (doc: AnyDoc | null) => (doc ? (doc.toObject({ versionKey: false }) as Record<string, unknown>) : null);

/** Builds list / create / update / delete / reorder handlers for an orderable collection. */
export function makeCrud({ model, schema, assets = () => [] }: CrudConfig) {
  return {
    list: asyncHandler(async (_req: Request, res: Response) => {
      const items = await model.find().sort({ order: 1, createdAt: 1 }).lean();
      res.json({ items });
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const data = schema.parse(req.body) as Record<string, unknown>;
      const last = await model.findOne().sort({ order: -1 }).select('order').lean();
      const doc = await model.create({ ...data, order: (last?.order ?? -1) + 1 });
      res.status(201).json({ item: toPlain(doc as AnyDoc) });
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const data = schema.parse(req.body) as Record<string, unknown>;
      const doc = (await model.findById(req.params.id)) as AnyDoc | null;
      if (!doc) throw ApiError.notFound('Item not found');
      const before = assets(doc.toObject() as Record<string, unknown>);
      doc.set(data);
      await doc.save();
      const after = assets(doc.toObject() as Record<string, unknown>);
      await deleteAssets(removedAssets(before, after));
      res.json({ item: toPlain(doc) });
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      const doc = (await model.findByIdAndDelete(req.params.id)) as AnyDoc | null;
      if (!doc) throw ApiError.notFound('Item not found');
      await deleteAssets(assets(doc.toObject() as Record<string, unknown>));
      res.json({ ok: true });
    }),

    reorder: asyncHandler(async (req: Request, res: Response) => {
      const { ids } = reorderSchema.parse(req.body);
      await model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
      res.json({ ok: true });
    }),
  };
}

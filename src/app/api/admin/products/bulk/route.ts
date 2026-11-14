import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { adminRoute, confirmPassword, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { normalizeCategory, parseAsinList } from '@/lib/products/validate';

const ACTIONS = ['show', 'hide', 'delete', 'category', 'pin', 'unpin'] as const;
type BulkAction = (typeof ACTIONS)[number];

/** Apply one action to up to 200 selected products. Deleting requires password confirmation. */
export const POST = adminRoute(async (ctx) => {
  const { admin, ip, body } = ctx;
  const action = ACTIONS.find((a) => a === body.action) as BulkAction | undefined;
  if (!action) throw new HttpError(400, 'Unknown bulk action');
  const asins = parseAsinList(body.asins, 200);
  if (asins.length === 0) throw new HttpError(400, 'Select at least one product');

  await connectDB();
  const filter = { asin: { $in: asins } };
  let affected = 0;
  let category: string | undefined;

  switch (action) {
    case 'delete':
      await confirmPassword(ctx);
      affected = (await ProductModel.deleteMany(filter)).deletedCount;
      break;
    case 'category':
      category = normalizeCategory(body.category);
      if (!category) throw new HttpError(400, 'Choose a category');
      affected = (await ProductModel.updateMany(filter, { $set: { category } })).modifiedCount;
      break;
    case 'show':
    case 'hide':
      affected = (await ProductModel.updateMany(filter, { $set: { isActive: action === 'show' } })).modifiedCount;
      break;
    case 'pin':
    case 'unpin':
      // Pinned = 'manual': stays listed when the discount ends and the sync never rewrites its text.
      affected = (await ProductModel.updateMany(filter, { $set: { source: action === 'pin' ? 'manual' : 'amazon' } })).modifiedCount;
      break;
  }

  await audit({ actor: admin.email, action: 'product.bulk', target: action, details: { asins, affected, category }, ip });
  revalidatePath('/', 'layout');
  return json({ message: `${affected} product${affected === 1 ? '' : 's'} updated`, affected });
});

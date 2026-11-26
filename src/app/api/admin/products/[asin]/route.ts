import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { adminRoute, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { ASIN_PATTERN, validateProductFields, ValidationError } from '@/lib/products/validate';
import { recordPrices } from '@/lib/products/priceHistory';

type Params = { asin: string };

function asinFrom(params: Params): string {
  const asin = params.asin.toUpperCase();
  if (!ASIN_PATTERN.test(asin)) throw new HttpError(400, 'Invalid ASIN');
  return asin;
}

/**
 * Edit a product. Send either the full form (title, description, …) or only
 * `{ isActive: boolean }` to show/hide it.
 */
export const PATCH = adminRoute<Params>(async ({ admin, ip, params, body }) => {
  const asin = asinFrom(params);
  await connectDB();

  const keys = Object.keys(body);
  let update: Record<string, unknown>;
  if (keys.length === 1 && typeof body.isActive === 'boolean') {
    update = { $set: { isActive: body.isActive } };
  } else {
    try {
      const { originalPrice, ...fields } = validateProductFields(body);
      update = {
        $set: { ...fields, ...(originalPrice ? { originalPrice } : {}), ...(typeof body.isActive === 'boolean' ? { isActive: body.isActive } : {}) },
        ...(originalPrice ? {} : { $unset: { originalPrice: 1 } }),
      };
    } catch (error) {
      if (error instanceof ValidationError) throw new HttpError(400, error.message);
      throw error;
    }
  }

  const product = await ProductModel.findOneAndUpdate({ asin }, update, { new: true }).lean();
  if (!product) throw new HttpError(404, 'Product not found');
  if (keys.length > 1) await recordPrices([{ asin, price: product.price, originalPrice: product.originalPrice }]);

  await audit({ actor: admin.email, action: 'product.updated', target: asin, details: { fields: keys.slice(0, 20) }, ip });
  revalidatePath('/', 'layout');
  return json({ message: 'Saved', product });
});

export const DELETE = adminRoute<Params>(async ({ admin, ip, params }) => {
  const asin = asinFrom(params);
  await connectDB();
  const product = await ProductModel.findOneAndDelete({ asin }).select('title').lean();
  if (!product) throw new HttpError(404, 'Product not found');
  await audit({ actor: admin.email, action: 'product.deleted', target: asin, details: { title: product.title }, ip });
  revalidatePath('/', 'layout');
  return json({ message: 'Deleted' });
});

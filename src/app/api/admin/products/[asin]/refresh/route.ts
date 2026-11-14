import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db/connect';
import ProductModel from '@/lib/db/models/product';
import { adminRoute, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { refreshOne } from '@/lib/admin/amazon';
import { ASIN_PATTERN } from '@/lib/products/validate';

export const maxDuration = 60;

/** Re-read this product's price from Amazon right now. */
export const POST = adminRoute<{ asin: string }>(
  async ({ admin, ip, params }) => {
    const asin = params.asin.toUpperCase();
    if (!ASIN_PATTERN.test(asin)) throw new HttpError(400, 'Invalid ASIN');
    await connectDB();
    if (!(await ProductModel.exists({ asin }))) throw new HttpError(404, 'Product not found');

    let snapshot;
    try {
      snapshot = await refreshOne(asin);
    } catch (error) {
      throw new HttpError(502, error instanceof Error ? error.message : 'Amazon request failed');
    }
    await audit({ actor: admin.email, action: 'product.refreshed', target: asin, details: snapshot ? { ...snapshot } : { hidden: true }, ip });
    revalidatePath('/', 'layout');
    return json(
      snapshot
        ? { message: `Price updated: $${snapshot.price.toFixed(2)} (${snapshot.discount}% off)`, ...snapshot }
        : { message: 'Amazon has no buyable offer for this item, so it was hidden.', hidden: true }
    );
  },
  { limit: 20 }
);

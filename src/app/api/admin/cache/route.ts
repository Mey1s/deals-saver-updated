import { revalidatePath } from 'next/cache';
import { adminRoute, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';

/** Rebuild every cached page so the store shows the latest data. */
export const POST = adminRoute(
  async ({ admin, ip }) => {
    revalidatePath('/', 'layout');
    await audit({ actor: admin.email, action: 'site.revalidated', ip });
    return json({ message: 'Site cache cleared. Pages rebuild on their next visit.' });
  },
  { limit: 5 }
);

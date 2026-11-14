import { isValidObjectId } from 'mongoose';
import connectDB from '@/lib/db/connect';
import NewsletterModel from '@/lib/db/models/newsletter';
import { adminRoute, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';

/** Remove a subscriber (unsubscribe requests, GDPR erasure). */
export const DELETE = adminRoute<{ id: string }>(async ({ admin, ip, params }) => {
  if (!isValidObjectId(params.id)) throw new HttpError(400, 'Invalid subscriber id');
  await connectDB();
  const doc = await NewsletterModel.findByIdAndDelete(params.id).select('email').lean<{ email: string }>();
  if (!doc) throw new HttpError(404, 'Subscriber not found');
  // Log a masked address: the audit log should not keep the erased person's email.
  const masked = doc.email.replace(/^(.).*(@.*)$/, '$1***$2');
  await audit({ actor: admin.email, action: 'subscriber.deleted', target: masked, ip });
  return json({ message: 'Subscriber removed' });
});

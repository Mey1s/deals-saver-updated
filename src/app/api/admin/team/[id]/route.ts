import { isValidObjectId } from 'mongoose';
import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { adminRoute, confirmPassword, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';

/** Revoke admin access. Their sessions end immediately. You cannot remove yourself. */
export const DELETE = adminRoute<{ id: string }>(
  async (ctx) => {
    const { admin, ip, params } = ctx;
    if (!isValidObjectId(params.id)) throw new HttpError(400, 'Invalid user id');
    if (params.id === admin.id) throw new HttpError(400, 'You cannot remove your own access');

    await confirmPassword(ctx);
    await connectDB();
    const user = await UserModel.findOneAndUpdate(
      { _id: params.id, role: 'admin' },
      { $set: { role: 'regular' }, $inc: { sessionVersion: 1 } }
    ).select('email');
    if (!user) throw new HttpError(404, 'Admin not found');

    await audit({ actor: admin.email, action: 'team.admin_removed', target: user.email, ip });
    return json({ message: `${user.email} no longer has admin access` });
  },
  { limit: 10 }
);

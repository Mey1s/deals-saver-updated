import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { adminRoute, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth/session';

/** "Sign out everywhere else": revokes every session except this one. */
export const POST = adminRoute(
  async ({ admin, ip }) => {
    await connectDB();
    const user = await UserModel.findByIdAndUpdate(admin.id, { $inc: { sessionVersion: 1 } }, { new: true }).select(
      'email role sessionVersion'
    );
    if (!user) return json({ message: 'Account not found' }, 404);
    await audit({ actor: admin.email, action: 'account.sessions_revoked', ip });
    const response = json({ message: 'All other sessions were signed out.' });
    response.cookies.set(SESSION_COOKIE, createSession(user.email, user.role, user.sessionVersion), sessionCookieOptions());
    return response;
  },
  { limit: 5 }
);

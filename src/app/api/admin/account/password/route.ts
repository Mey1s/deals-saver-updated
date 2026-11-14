import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { adminRoute, confirmPassword, HttpError, json } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { passwordProblem } from '@/lib/admin/password';
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth/session';

/**
 * Change your password. `password` is the current one. Signs out every other
 * session; this browser gets a fresh session.
 */
export const POST = adminRoute(
  async (ctx) => {
    const { admin, ip, body } = ctx;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const problem = passwordProblem(newPassword, admin.email);
    if (problem) throw new HttpError(400, problem);
    if (newPassword === body.password) throw new HttpError(400, 'Choose a password different from the current one');

    await confirmPassword(ctx);
    await connectDB();
    const user = await UserModel.findByIdAndUpdate(
      admin.id,
      { $set: { passwordHash: await UserModel.hashPassword(newPassword) }, $inc: { sessionVersion: 1 } },
      { new: true }
    ).select('email role sessionVersion');
    if (!user) throw new HttpError(404, 'Account not found');

    await audit({ actor: admin.email, action: 'account.password_changed', ip });
    const response = json({ message: 'Password changed. Other devices were signed out.' });
    response.cookies.set(SESSION_COOKIE, createSession(user.email, user.role, user.sessionVersion), sessionCookieOptions());
    return response;
  },
  { limit: 10 }
);

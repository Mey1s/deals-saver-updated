import connectDB from '@/lib/db/connect';
import UserModel from '@/lib/db/models/user';
import { adminRoute, confirmPassword, HttpError, json, stringField } from '@/lib/admin/api';
import { audit } from '@/lib/admin/audit';
import { passwordProblem } from '@/lib/admin/password';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Add an admin (or promote an existing account). Requires your password. */
export const POST = adminRoute(
  async (ctx) => {
    const { admin, ip, body } = ctx;
    const email = stringField(body, 'email', 254).toLowerCase();
    const name = stringField(body, 'name', 80);
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!EMAIL.test(email)) throw new HttpError(400, 'Enter a valid email address');
    if (!name) throw new HttpError(400, 'Enter a name');
    const problem = passwordProblem(newPassword, email);
    if (problem) throw new HttpError(400, problem);

    await confirmPassword(ctx);
    await connectDB();
    if (await UserModel.exists({ email, role: 'admin' })) throw new HttpError(409, 'That person is already an admin');

    const passwordHash = await UserModel.hashPassword(newPassword);
    await UserModel.findOneAndUpdate(
      { email },
      { $set: { email, name, role: 'admin', passwordHash }, $inc: { sessionVersion: 1 } },
      { upsert: true, setDefaultsOnInsert: true }
    );
    await audit({ actor: admin.email, action: 'team.admin_added', target: email, ip });
    return json({ message: `${email} can now sign in` }, 201);
  },
  { limit: 10 }
);

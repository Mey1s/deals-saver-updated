/**
 * Forgot password: set a new password for an existing account, straight in the
 * database. Like admin:create, it runs only on a machine that already has
 * MONGODB_URI, so there is no public reset endpoint anyone could abuse.
 *
 *   npm run admin:forgot
 *   npm run admin:forgot -- you@example.com
 *   npm run admin:forgot:prod -- you@example.com   (production database)
 *
 * The new password is typed at a hidden prompt (never a command-line argument, so
 * it stays out of shell history). The account is signed out everywhere afterwards.
 */
import { confirmDatabase, loadScriptEnv } from './lib/env';
import { ask, askNewPassword, EMAIL } from './lib/prompt';

const { prod, args } = loadScriptEnv();

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set. Run this from the project folder with your .env present.');

  const mongoose = (await import('mongoose')).default;
  const { default: connectDB } = await import('../src/lib/db/connect');
  const { default: UserModel } = await import('../src/lib/db/models/user');
  const { passwordProblem } = await import('../src/lib/admin/password');
  const { audit } = await import('../src/lib/admin/audit');

  const email = (args[0] || (await ask('Email of the account: '))).toLowerCase().trim();
  if (!EMAIL.test(email)) throw new Error('That is not a valid email address.');

  await connectDB();
  if (!(await confirmDatabase(mongoose.connection, prod))) {
    console.log('Nothing changed.');
    await mongoose.disconnect();
    return;
  }

  const user = await UserModel.findOne({ email }).select('name role').lean();
  if (!user) {
    await mongoose.disconnect();
    throw new Error(`No account with ${email}. To create one, run: npm run admin:create${prod ? ':prod' : ''} -- ${email}`);
  }
  console.log(`Found ${user.name} <${email}> (${user.role}).`);

  const password = await askNewPassword((candidate) => passwordProblem(candidate, email));

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: { passwordHash: await UserModel.hashPassword(password) },
      $inc: { sessionVersion: 1 }, // ends any existing sessions for this account
    }
  );
  await audit({ actor: 'cli', action: 'account.password_changed', target: email, details: { via: 'admin:forgot' } });

  console.log(`\n✓ Password reset for ${email}. All other sessions were signed out. Sign in at /login.`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(`\n✕ ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});

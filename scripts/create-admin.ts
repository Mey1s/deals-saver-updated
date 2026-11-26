/**
 * Create an admin account, or reset an existing account's password, straight in
 * the database. Runs only on a machine that already has MONGODB_URI, so there is
 * no web endpoint anyone could abuse.
 *
 *   npm run admin:create
 *   npm run admin:create -- you@example.com "Your Name"
 *   npm run admin:create:prod -- you@example.com "Your Name"   (production database)
 *
 * The password is typed at a hidden prompt (never a command-line argument, so it
 * stays out of shell history). Resetting an existing account signs it out everywhere.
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

  const [argEmail, ...nameParts] = args;
  const email = (argEmail || (await ask('Email: '))).toLowerCase();
  if (!EMAIL.test(email)) throw new Error('That is not a valid email address.');

  await connectDB();
  if (!(await confirmDatabase(mongoose.connection, prod))) {
    console.log('Nothing changed.');
    await mongoose.disconnect();
    return;
  }
  const existing = await UserModel.findOne({ email }).select('name role').lean();
  if (existing) {
    const verb = existing.role === 'admin' ? 'reset the password of this admin' : 'make this existing user an admin';
    const answer = await ask(`${email} already exists. ${verb[0].toUpperCase()}${verb.slice(1)}? [y/N] `);
    if (answer.toLowerCase() !== 'y') {
      console.log('Nothing changed.');
      await mongoose.disconnect();
      return;
    }
  }

  const name = nameParts.join(' ').trim() || existing?.name || (await ask('Name: '));
  if (!name) throw new Error('A name is required.');

  const password = await askNewPassword((candidate) => passwordProblem(candidate, email));

  await UserModel.findOneAndUpdate(
    { email },
    {
      $set: { email, name: name.slice(0, 80), role: 'admin', passwordHash: await UserModel.hashPassword(password) },
      $inc: { sessionVersion: 1 }, // ends any existing sessions for this account
    },
    { upsert: true, setDefaultsOnInsert: true }
  );
  await audit({ actor: 'cli', action: 'team.admin_added', target: email, details: { reset: Boolean(existing) } });

  console.log(`\n✓ ${email} is an admin${existing ? ' (password reset, other sessions signed out)' : ''}. Sign in at /login.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(`\n✕ ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});

/**
 * Create an admin account, or reset an existing account's password, straight in
 * the database. Runs only on a machine that already has MONGODB_URI, so there is
 * no web endpoint anyone could abuse.
 *
 *   npm run admin:create
 *   npm run admin:create -- you@example.com "Your Name"
 *
 * The password is typed at a hidden prompt (never a command-line argument, so it
 * stays out of shell history). Resetting an existing account signs it out everywhere.
 */
import { config as loadEnv } from 'dotenv';
import { createInterface } from 'node:readline/promises';

loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

/** Read a line without echoing it. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      reject(new Error('Run this in an interactive terminal so the password can be typed privately.'));
      return;
    }
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          stdin.setRawMode(false);
          process.stdout.write('\n');
          process.exit(130); // Ctrl+C
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
        } else if (char >= ' ') {
          value += char;
          process.stdout.write('•');
        }
      }
    };
    stdin.on('data', onData);
  });
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set. Run this from the project folder with your .env present.');

  const mongoose = (await import('mongoose')).default;
  const { default: connectDB } = await import('../src/lib/db/connect');
  const { default: UserModel } = await import('../src/lib/db/models/user');
  const { passwordProblem } = await import('../src/lib/admin/password');
  const { audit } = await import('../src/lib/admin/audit');

  const [argEmail, ...nameParts] = process.argv.slice(2);
  const email = (argEmail || (await ask('Email: '))).toLowerCase();
  if (!EMAIL.test(email)) throw new Error('That is not a valid email address.');

  await connectDB();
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

  let password = '';
  for (;;) {
    password = await askHidden('Password (12+ characters): ');
    const problem = passwordProblem(password, email);
    if (problem) {
      console.log(`  ✕ ${problem}. Try again.`);
      continue;
    }
    if ((await askHidden('Repeat password: ')) !== password) {
      console.log('  ✕ The passwords do not match. Try again.');
      continue;
    }
    break;
  }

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

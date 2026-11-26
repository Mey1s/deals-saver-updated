/**
 * Environment loading for the admin CLI scripts.
 *
 * By default `.env.local` (local dev database) takes precedence over `.env`.
 * Pass `--prod` to skip `.env.local` and use the production MONGODB_URI from `.env`.
 * A MONGODB_URI already set in the shell always wins over both files.
 */
import { config as loadEnv } from 'dotenv';
import { ask } from './prompt';

export function loadScriptEnv(argv = process.argv.slice(2)) {
  const prod = argv.includes('--prod');
  if (!prod) loadEnv({ path: '.env.local', quiet: true });
  loadEnv({ path: '.env', quiet: true });
  return { prod, args: argv.filter((arg) => arg !== '--prod') };
}

/** Print which database is connected; with --prod, require an explicit "y" before continuing. */
export async function confirmDatabase(connection: { host: string; name: string }, prod: boolean): Promise<boolean> {
  const label = `${connection.host}/${connection.name}`;
  if (!prod) {
    console.log(`Database: ${label} (dev — add --prod to use production)`);
    return true;
  }
  console.log(`⚠ PRODUCTION database: ${label}`);
  return (await ask('Make changes to the production database? [y/N] ')).toLowerCase() === 'y';
}

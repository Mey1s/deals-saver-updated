/**
 * Configuration checks shown on the Security page. Reports only whether each
 * setting is present and strong enough, never its value.
 */
import { readCreatorsConfig } from '@/lib/amazon/creatorsApi';

export interface HealthCheck {
  label: string;
  status: 'ok' | 'warn' | 'error';
  detail: string;
}

export function getHealthChecks(env = process.env): HealthCheck[] {
  const checks: HealthCheck[] = [];
  const secret = env.AUTH_SECRET ?? '';
  checks.push(
    secret.length >= 32 && secret !== 'change-me-in-env'
      ? { label: 'Session signing key', status: 'ok', detail: 'AUTH_SECRET is set and long enough.' }
      : { label: 'Session signing key', status: 'error', detail: 'Set AUTH_SECRET to a random string of 32+ characters.' }
  );

  checks.push(
    env.MONGODB_URI
      ? { label: 'Database', status: 'ok', detail: 'MONGODB_URI is configured.' }
      : { label: 'Database', status: 'error', detail: 'MONGODB_URI is missing.' }
  );

  const cron = env.CRON_SECRET ?? '';
  checks.push(
    cron.length >= 16
      ? { label: 'Daily sync (cron)', status: 'ok', detail: 'CRON_SECRET is set; /api/cron/deals is protected.' }
      : { label: 'Daily sync (cron)', status: 'warn', detail: 'CRON_SECRET is missing or shorter than 16 characters, so the daily sync cannot run.' }
  );

  const apiKey = env.API_KEY ?? '';
  checks.push(
    !apiKey
      ? { label: 'Product API key', status: 'ok', detail: 'API_KEY is not set, so product creation is only possible from this dashboard.' }
      : apiKey.length >= 24
        ? { label: 'Product API key', status: 'ok', detail: 'API_KEY is set and long enough for scripted product creation.' }
        : { label: 'Product API key', status: 'warn', detail: 'API_KEY is shorter than 24 characters and is ignored. Use a longer random key.' }
  );

  const amazon = readCreatorsConfig(env);
  checks.push(
    'missing' in amazon
      ? { label: 'Amazon Creators API', status: 'warn', detail: `Not configured (missing ${amazon.missing.join(', ')}). Import and sync are disabled.` }
      : { label: 'Amazon Creators API', status: 'ok', detail: 'Credentials present. Import and sync are enabled.' }
  );

  checks.push(
    env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG || env.AMAZON_PARTNER_TAG
      ? { label: 'Affiliate tag', status: 'ok', detail: 'An Associates tag is configured for links.' }
      : { label: 'Affiliate tag', status: 'warn', detail: 'No Associates tag set; links will not earn commission.' }
  );

  return checks;
}

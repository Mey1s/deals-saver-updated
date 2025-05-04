import { Metadata } from 'next';
import enCommon from '@/locales/en/common.json';

// Simple server-side translation using default English translations
const t = enCommon.common;

export const metadata: Metadata = {
  title: `${t.title} - ${t.home}`,
  description: t.discoverDiscounts,
}; 
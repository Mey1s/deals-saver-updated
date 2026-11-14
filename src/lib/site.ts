/** Site-wide constants used in metadata, sitemap and UI copy. */
export const SITE = {
  name: 'Deals Saver',
  tagline: 'Clip the best Amazon deals',
  description:
    'Real Amazon price drops, checked daily and sorted by how much you actually save.',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://deals-saver.com',
} as const;

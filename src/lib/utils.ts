/**
 * Ensure an Amazon product URL carries the associate tag.
 * Short links (amzn.to) already embed the tag and are returned unchanged.
 */
export function formatAffiliateLink(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'amzn.to' || !parsed.hostname.includes('amazon.')) return url;

    const tag = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG;
    if (tag && !parsed.searchParams.has('tag')) parsed.searchParams.set('tag', tag);
    return parsed.toString();
  } catch {
    return url;
  }
}

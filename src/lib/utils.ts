/** The Associates tag every outbound Amazon link should carry, if configured. */
export function associateTag(): string | undefined {
  return process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG || undefined;
}

/**
 * Force an Amazon product URL to carry our associate tag, replacing any other tag
 * (e.g. one from an older Associates account).
 * Short amzn.to links hide their tag, so when the ASIN is known they are rewritten to
 * a canonical `/dp/ASIN` link; without the ASIN they are returned unchanged.
 */
export function formatAffiliateLink(url: string, asin?: string, tag = associateTag()): string {
  if (!url) return '';
  if (!tag) return url;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'amzn.to') {
      return asin ? `https://www.amazon.com/dp/${asin}?tag=${encodeURIComponent(tag)}` : url;
    }
    if (!/(^|\.)amazon\./.test(parsed.hostname)) return url;
    parsed.searchParams.set('tag', tag);
    // A SiteStripe linkId belongs to the account that generated the link.
    parsed.searchParams.delete('linkId');
    return parsed.toString();
  } catch {
    return url;
  }
}

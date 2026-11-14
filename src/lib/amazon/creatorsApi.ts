/**
 * Minimal client for the Amazon Associates Creators API (the successor of
 * PA-API 5, which Amazon retired in 2026).
 *
 * Docs: https://affiliate-program.amazon.com/creatorsapi/docs/en-us/get-started
 * - OAuth2 client-credentials token from a regional endpoint (by credential version)
 * - POST https://creatorsapi.amazon/catalog/v1/{searchItems|getItems}
 *   with `Authorization: Bearer …` and `x-marketplace`
 *
 * Server-only: never import this from a client component.
 */

const TOKEN_ENDPOINTS: Record<string, string> = {
  '3.1': 'https://api.amazon.com/auth/o2/token', // NA: US, CA, MX, BR
  '3.2': 'https://api.amazon.co.uk/auth/o2/token', // EU + IN, AE, SA, TR, EG
  '3.3': 'https://api.amazon.co.jp/auth/o2/token', // FE: JP, SG, AU
};

export const RESOURCES = [
  'itemInfo.title',
  'itemInfo.features',
  'itemInfo.byLineInfo',
  'images.primary.large',
  'images.variants.large',
  'offersV2.listings.price',
  'offersV2.listings.availability',
  'offersV2.listings.condition',
  'offersV2.listings.isBuyBoxWinner',
  'offersV2.listings.dealDetails',
  'browseNodeInfo.browseNodes',
  'browseNodeInfo.browseNodes.ancestor',
] as const;

/* ---------- Response types (only the fields we read) ---------- */

export interface Money {
  amount?: number;
  currency?: string;
  displayAmount?: string;
}

export interface Listing {
  isBuyBoxWinner?: boolean;
  price?: {
    money?: Money;
    savingBasis?: { money?: Money; savingBasisType?: string };
    savings?: { money?: Money; percentage?: number };
  };
  availability?: { type?: string };
  condition?: { value?: string };
  dealDetails?: { endTime?: string } | null;
}

interface Image {
  url?: string;
}

interface BrowseNode {
  displayName?: string;
  contextFreeName?: string;
  ancestor?: BrowseNode | null;
}

export interface CatalogItem {
  asin: string;
  detailPageURL?: string;
  itemInfo?: {
    title?: { displayValue?: string };
    features?: { displayValues?: string[] };
    byLineInfo?: { brand?: { displayValue?: string } };
  };
  images?: {
    primary?: { large?: Image; hiRes?: Image | null };
    variants?: { large?: Image }[];
  };
  offersV2?: { listings?: Listing[] };
  browseNodeInfo?: { browseNodes?: BrowseNode[] } | null;
}

export interface ApiError {
  code?: string;
  message?: string;
}

export interface SearchParams {
  keywords: string;
  searchIndex?: string;
  browseNodeId?: string;
  minSavingPercent?: number;
  itemCount?: number;
  itemPage?: number;
  sortBy?: 'AvgCustomerReviews' | 'Featured' | 'NewestArrivals' | 'Price:HighToLow' | 'Price:LowToHigh' | 'Relevance';
}

/* ---------- Config ---------- */

export interface CreatorsConfig {
  clientId: string;
  clientSecret: string;
  partnerTag: string;
  marketplace: string;
  tokenUrl: string;
  apiUrl: string;
}

export class CreatorsApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly errors: ApiError[] = [],
    /** True when retrying other calls cannot succeed either (bad credentials, no API access). */
    readonly fatal = status === 401 || status === 403
  ) {
    super(message);
    this.name = 'CreatorsApiError';
  }
}

/** Reads credentials from the environment. Returns the list of missing variables when not configured. */
export function readCreatorsConfig(env = process.env): { config: CreatorsConfig } | { missing: string[] } {
  const clientId = env.AMAZON_CREATORS_CLIENT_ID;
  const clientSecret = env.AMAZON_CREATORS_CLIENT_SECRET;
  const partnerTag = env.AMAZON_PARTNER_TAG || env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG;
  const version = env.AMAZON_CREATORS_CREDENTIAL_VERSION || '3.1';

  const missing = [
    !clientId && 'AMAZON_CREATORS_CLIENT_ID',
    !clientSecret && 'AMAZON_CREATORS_CLIENT_SECRET',
    !partnerTag && 'AMAZON_PARTNER_TAG',
  ].filter(Boolean) as string[];
  const tokenUrl = env.AMAZON_CREATORS_TOKEN_URL || TOKEN_ENDPOINTS[version];
  if (!tokenUrl) missing.push(`AMAZON_CREATORS_CREDENTIAL_VERSION (got "${version}", expected 3.1, 3.2 or 3.3)`);
  if (missing.length) return { missing };

  return {
    config: {
      clientId: clientId!,
      clientSecret: clientSecret!,
      partnerTag: partnerTag!,
      marketplace: env.AMAZON_MARKETPLACE || 'www.amazon.com',
      tokenUrl,
      apiUrl: (env.AMAZON_CREATORS_API_URL || 'https://creatorsapi.amazon').replace(/\/$/, ''),
    },
  };
}

/* ---------- Client ---------- */

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class CreatorsApiClient {
  private token: { value: string; expiresAt: number } | null = null;
  private lastRequestAt = 0;

  /** Minimum gap between API calls. Amazon publishes no hard limit; 1 req/s is the conservative PA-API heritage. */
  constructor(
    private readonly config: CreatorsConfig,
    private readonly minIntervalMs = 1100
  ) {}

  get partnerTag() {
    return this.config.partnerTag;
  }

  get marketplace() {
    return this.config.marketplace;
  }

  private async getToken(): Promise<string> {
    if (this.token && Date.now() < this.token.expiresAt - 60_000) return this.token.value;

    const response = await fetch(this.config.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        scope: 'creatorsapi::default',
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const body = (await response.json().catch(() => ({}))) as {
      access_token?: string;
      expires_in?: number;
      error?: string;
      error_description?: string;
    };
    if (!response.ok || !body.access_token) {
      throw new CreatorsApiError(
        `Token request failed (${response.status}): ${body.error_description || body.error || 'no access_token in response'}`,
        response.status,
        [],
        response.status < 500
      );
    }
    this.token = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000 };
    return this.token.value;
  }

  private async post<T>(operation: 'searchItems' | 'getItems', payload: Record<string, unknown>): Promise<T> {
    const body = JSON.stringify({
      partnerTag: this.config.partnerTag,
      partnerType: 'Associates',
      marketplace: this.config.marketplace,
      languagesOfPreference: ['en_US'],
      resources: RESOURCES,
      ...payload,
    });

    for (let attempt = 0; ; attempt++) {
      const wait = this.lastRequestAt + this.minIntervalMs - Date.now();
      if (wait > 0) await sleep(wait);
      this.lastRequestAt = Date.now();

      let response: Response;
      try {
        response = await fetch(`${this.config.apiUrl}/catalog/v1/${operation}`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${await this.getToken()}`,
            'Content-Type': 'application/json',
            'x-marketplace': this.config.marketplace,
          },
          body,
          signal: AbortSignal.timeout(20_000),
        });
      } catch (error) {
        if (error instanceof CreatorsApiError) throw error; // token failure: retrying will not help
        if (attempt < 2) {
          await sleep(1000 * (attempt + 1));
          continue;
        }
        throw new CreatorsApiError(`${operation}: network error (${error instanceof Error ? error.message : error})`);
      }

      const data = (await response.json().catch(() => ({}))) as T & { errors?: ApiError[] };
      if (response.ok) return data;

      if (response.status === 401 && attempt === 0) {
        this.token = null; // expired or revoked: fetch a fresh token once
        continue;
      }
      if ((response.status === 429 || response.status >= 500) && attempt < 3) {
        const retryAfter = Number(response.headers.get('retry-after'));
        await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 30) * 1000 : 2000 * 2 ** attempt);
        continue;
      }
      const first = data.errors?.[0];
      throw new CreatorsApiError(
        `${operation} failed (${response.status})${first ? `: ${first.code} ${first.message ?? ''}`.trimEnd() : ''}`,
        response.status,
        data.errors
      );
    }
  }

  async searchItems(params: SearchParams): Promise<{ items: CatalogItem[]; total: number; errors: ApiError[] }> {
    const data = await this.post<{ searchResult?: { items?: CatalogItem[]; totalResultCount?: number }; errors?: ApiError[] }>(
      'searchItems',
      {
        keywords: params.keywords,
        searchIndex: params.searchIndex ?? 'All',
        itemCount: Math.min(10, Math.max(1, params.itemCount ?? 10)),
        itemPage: Math.min(10, Math.max(1, params.itemPage ?? 1)),
        condition: 'New',
        availability: 'Available',
        ...(params.browseNodeId && { browseNodeId: params.browseNodeId }),
        ...(params.minSavingPercent && { minSavingPercent: Math.min(99, Math.max(1, Math.round(params.minSavingPercent))) }),
        ...(params.sortBy && { sortBy: params.sortBy }),
      }
    );
    return {
      items: data.searchResult?.items ?? [],
      total: data.searchResult?.totalResultCount ?? 0,
      errors: data.errors ?? [],
    };
  }

  /** Looks up to 10 ASINs. Items Amazon cannot return come back in `errors` (e.g. ItemNotAccessible). */
  async getItems(asins: string[]): Promise<{ items: CatalogItem[]; errors: ApiError[] }> {
    if (asins.length === 0) return { items: [], errors: [] };
    if (asins.length > 10) throw new Error('getItems accepts at most 10 ASINs per call');
    // The docs show both `itemsResult` and `itemResults` as the container; accept either.
    const data = await this.post<{ itemsResult?: { items?: CatalogItem[] }; itemResults?: { items?: CatalogItem[] }; errors?: ApiError[] }>(
      'getItems',
      { itemIds: asins, itemIdType: 'ASIN', condition: 'New' }
    );
    return { items: data.itemsResult?.items ?? data.itemResults?.items ?? [], errors: data.errors ?? [] };
  }
}

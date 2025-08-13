import dotenv from "dotenv";
dotenv.config();

import mongoose, { Document, Schema } from "mongoose";
import connectDB from "@/lib/db/connect"; // your mongo connection file
import util from "util";

// Import amazon-paapi (types provided via custom declaration)
import amazonPaapi from "amazon-paapi";

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

/**
 * --- Config ---
 */
const {
  PAAPI_ACCESS_KEY,
  PAAPI_SECRET_KEY,
  PAAPI_PARTNER_TAG,
  PAAPI_MARKETPLACE = "www.amazon.com",
  PAAPI_PARTNER_TYPE = "Associates",
  RATE_LIMIT_MS = "600",
} = process.env;

if (!PAAPI_ACCESS_KEY || !PAAPI_SECRET_KEY || !PAAPI_PARTNER_TAG) {
  throw new Error(
    "Please set PAAPI_ACCESS_KEY, PAAPI_SECRET_KEY and PAAPI_PARTNER_TAG in your .env"
  );
}

/**
 * Mongoose Product schema
 */
interface IProduct extends Document {
  asin: string;
  title?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  discount?: number;
  category?: string;
  imageUrls?: string[];
  videoUrls?: string[];
  affiliateLink?: string;
}

const productSchema = new Schema<IProduct>(
  {
    asin: { type: String, required: true, unique: true },
    title: String,
    description: String,
    price: Number,
    originalPrice: Number,
    discount: Number,
    category: String,
    imageUrls: [String],
    videoUrls: [String],
    affiliateLink: String,
  },
  { timestamps: true }
);

const ProductModel =
  mongoose.models.Product ||
  mongoose.model<IProduct>("Product", productSchema, "products");

/**
 * Extract price helpers
 */
function extractPrice(item: any) {
  const tryPaths = [
    "OffersV2.Listings.0.Price.Amount",
    "Offers.Listings.0.Price.Amount",
    "Offers.Listings.0.SavingBasis.Amount",
    "ItemInfo.ListPrice.Amount",
  ];
  const getByPath = (obj: any, path: string) =>
    path.split(".").reduce((acc: any, k) => (acc ? acc[k] : undefined), obj);

  for (const p of tryPaths) {
    const val = getByPath(item, p);
    if (typeof val === "number") return val;
    if (val && typeof val === "object" && (val.Amount || val.DisplayAmount)) {
      return Number(val.Amount ?? undefined);
    }
  }
  return undefined;
}

function extractListPrice(item: any) {
  const candidates = [
    "OffersV2.Listings.0.Price.ListPrice.Amount",
    "Offers.Listings.0.Price.ListPrice.Amount",
    "ItemInfo.ListPrice.Amount",
  ];
  const get = (obj: any, path: string) =>
    path.split(".").reduce((acc: any, k) => (acc ? acc[k] : undefined), obj);

  for (const c of candidates) {
    const v = get(item, c);
    if (typeof v === "number") return v;
    if (v && typeof v === "object" && (v.Amount || v.DisplayAmount)) {
      return Number(v.Amount ?? undefined);
    }
  }
  return undefined;
}

/**
 * Deal detection
 */
function isDeal(item: any, minDiscountPct = 10) {
  const hasDealDetails =
    item?.OffersV2?.Listings?.some(
      (l: any) => l?.DealDetails && Object.keys(l.DealDetails).length > 0
    ) ||
    item?.Offers?.Listings?.some(
      (l: any) => l?.DealDetails && Object.keys(l.DealDetails).length > 0
    );

  if (hasDealDetails) return true;

  const price = extractPrice(item);
  const listPrice = extractListPrice(item);

  if (typeof price === "number" && typeof listPrice === "number" && listPrice > 0) {
    const pct = Math.round(((listPrice - price) / listPrice) * 100);
    if (pct >= minDiscountPct) return true;
  }

  return false;
}

/**
 * Normalize into your desired format
 */
function normalizeItem(item: any, marketplaceHost = PAAPI_MARKETPLACE) {
  const asin = item?.ASIN;
  const title = item?.ItemInfo?.Title?.DisplayValue ?? item?.ItemInfo?.Title;
  const features =
    item?.ItemInfo?.Features?.DisplayValues ?? item?.ItemInfo?.Features;
  const description = Array.isArray(features)
    ? features.join("\n")
    : item?.ItemInfo?.ProductInfo?.ByLineInfo?.Manufacturer ?? "";
  const price = extractPrice(item);
  const originalPrice = extractListPrice(item);
  const discount =
    typeof price === "number" &&
    typeof originalPrice === "number" &&
    originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined;

  const images: string[] = [];
  try {
    const p = item?.Images?.Primary;
    if (p?.Large?.URL) images.push(p.Large.URL);
    if (p?.Medium?.URL) images.push(p.Medium.URL);
    if (p?.Small?.URL) images.push(p.Small.URL);
    const variants = item?.Images?.Variants;
    if (variants && typeof variants === "object") {
      Object.values(variants).forEach((v: any) => {
        if (v?.Large?.URL) images.push(v.Large.URL);
      });
    }
  } catch {}

  const category =
    item?.BrowseNodeInfo?.BrowseNodes?.[0]?.DisplayName ?? undefined;

  const detailUrl =
    item?.DetailPageURL ??
    (asin
      ? `https://${marketplaceHost}/dp/${asin}?tag=${PAAPI_PARTNER_TAG}`
      : undefined);

  return {
    asin,
    title,
    description,
    price: typeof price === "number" ? Number(price) : undefined,
    originalPrice:
      typeof originalPrice === "number" ? Number(originalPrice) : undefined,
    discount: typeof discount === "number" ? discount : undefined,
    category,
    imageUrls: images.filter(Boolean),
    videoUrls: [],
    affiliateLink: detailUrl,
  };
}

/**
 * Main fetch & save
 */
async function fetchDealsAndSave({
  keywords = ["a", "the", "deal", "sale"],
  pages = 3,
  itemCount = 10,
  searchIndex = "All",
  minDiscountPct = 10,
}: {
  keywords?: string[];
  pages?: number;
  itemCount?: number;
  searchIndex?: string;
  minDiscountPct?: number;
}) {
  await connectDB();
  console.log("Connected to MongoDB");

  const commonParameters = {
    AccessKey: PAAPI_ACCESS_KEY!,
    SecretKey: PAAPI_SECRET_KEY!,
    PartnerTag: PAAPI_PARTNER_TAG!,
    PartnerType: PAAPI_PARTNER_TYPE!,
    Marketplace: PAAPI_MARKETPLACE!,
  };

  const resources = [
    "Images.Primary.Large",
    "Images.Primary.Medium",
    "ItemInfo.Title",
    "ItemInfo.Features",
    "BrowseNodeInfo.BrowseNodes",
    "OffersV2.Listings",
    "Offers.Listings",
    "DetailPageURL",
    "ItemInfo.ListPrice",
  ];

  const collectedASINs = new Set<string>();
  let savedCount = 0;

  for (const kw of keywords) {
    for (let page = 1; page <= pages; page++) {
      const requestParameters = {
        Keywords: kw,
        ItemCount: Math.min(10, Math.max(1, itemCount)),
        ItemPage: Math.max(1, page),
        SearchIndex: searchIndex,
        Resources: resources,
      };

      try {
        console.log(`Searching keyword="${kw}" page=${page}`);
        const resp = await amazonPaapi(
          "SearchItems",
          commonParameters,
          requestParameters
        );

        const items: any[] = resp?.SearchResult?.Items ?? [];
        for (const it of items) {
          try {
            if (!it?.ASIN) continue;
            if (collectedASINs.has(it.ASIN)) continue;

            if (!isDeal(it, minDiscountPct)) continue;

            const normalized = normalizeItem(it, PAAPI_MARKETPLACE!);
            if (!normalized.asin) continue;

            await ProductModel.findOneAndUpdate(
              { asin: normalized.asin },
              { $set: normalized },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );

            collectedASINs.add(normalized.asin);
            savedCount++;
            console.log(`Saved ASIN ${normalized.asin} -> ${normalized.title ?? ""}`);
          } catch (innerErr) {
            console.warn("Error processing item:", innerErr);
          }
        }

        await sleep(Number(RATE_LIMIT_MS));
      } catch (err: any) {
        console.error("SearchItems error:", err);
        if (err?.status === 429) {
          console.warn("Throttled; backing off 5s");
          await sleep(5000);
        } else {
          await sleep(1000);
        }
      }
    }
  }

  console.log(`Done. Saved ${savedCount} products (unique: ${collectedASINs.size})`);
}

/**
 * Run
 */
(async () => {
  try {
    await fetchDealsAndSave({
      keywords: ["a", "the", "discount", "deal"],
      pages: 3,
      itemCount: 10,
      searchIndex: "All",
      minDiscountPct: 15,
    });
    process.exit(0);
  } catch (e) {
    console.error("Fatal error:", e);
    process.exit(1);
  }
})();

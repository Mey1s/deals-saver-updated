import mongoose, { Schema, type Model } from 'mongoose';

/** Product as stored in MongoDB. */
interface ProductRecord {
  uniqueId: string;
  asin: string;
  title: string;
  description: string;
  /** Our own short review/verdict, written in the admin. Shown as "Our take"; never touched by the sync. */
  editorNote?: string;
  price: number;
  originalPrice?: number;
  discount: number;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
  affiliateLink: string;
  /** 'manual' = added in the admin form; 'amazon' = imported by the Creators API sync. */
  source: 'manual' | 'amazon';
  /** Hidden from the store when false (offer ended, deal expired, item unavailable). */
  isActive: boolean;
  /** When price/availability were last confirmed with Amazon. */
  priceUpdatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Product after serialization for React components: plain JSON,
 * `_id` as string and dates as ISO strings.
 */
export interface IProduct
  extends Omit<ProductRecord, 'createdAt' | 'updatedAt' | 'priceUpdatedAt' | 'uniqueId' | 'description' | 'source' | 'isActive'> {
  _id: string;
  description?: string;
  source?: ProductRecord['source'];
  isActive?: boolean;
  priceUpdatedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

const ProductSchema = new Schema<ProductRecord>(
  {
    uniqueId: { type: String, required: true, unique: true },
    asin: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    editorNote: { type: String, default: '' },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    discount: { type: Number, required: true },
    category: { type: String, required: true },
    imageUrls: { type: [String], required: true },
    videoUrls: { type: [String], default: [] },
    affiliateLink: { type: String, required: true },
    source: { type: String, enum: ['manual', 'amazon'], default: 'manual' },
    isActive: { type: Boolean, default: true },
    priceUpdatedAt: { type: Date },
  },
  { timestamps: true }
);

ProductSchema.index({ title: 'text', description: 'text' });
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ discount: -1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ priceUpdatedAt: 1 });

export type { ProductRecord };

const ProductModel: Model<ProductRecord> =
  (mongoose.models.Product as Model<ProductRecord>) ||
  mongoose.model<ProductRecord>('Product', ProductSchema, 'products');

export default ProductModel;

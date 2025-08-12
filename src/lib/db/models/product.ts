import mongoose, { Schema, Document, Types } from 'mongoose';

// Define an interface for a serialized Product (not extended from Document)
export interface IProduct {
  _id?: string; // String representation of MongoDB ObjectId
  uniqueId: string;
  asin: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount: number;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
  affiliateLink: string;
  createdAt: Date;
  updatedAt: Date;
}

// Define the MongoDB document type (not exported)
interface ProductDocument extends Document {
  uniqueId: string;
  asin: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount: number;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
  affiliateLink: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    uniqueId: { type: String, required: true, unique: true },
    asin: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    discount: { type: Number, required: true },
    category: { type: String, required: true },
    imageUrls: { type: [String], required: true },
    videoUrls: { type: [String], default: [] },
    affiliateLink: { type: String, required: true },
  },
  { timestamps: true }
);

// Create a text index for search functionality
ProductSchema.index({ title: 'text', description: 'text' });

export default mongoose.models.Product || mongoose.model<ProductDocument>('Product', ProductSchema, 'products'); 
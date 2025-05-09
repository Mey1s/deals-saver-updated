import mongoose, { Schema, Document } from 'mongoose';

// Define the interface for a newsletter subscriber
export interface INewsletterSubscriber {
  email: string;
  createdAt: Date;
  hasConfirmedTerms: boolean;
}

// Define the MongoDB document type
interface NewsletterSubscriberDocument extends Document, INewsletterSubscriber {}

// Create the schema
const NewsletterSubscriberSchema = new Schema<NewsletterSubscriberDocument>({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  hasConfirmedTerms: {
    type: Boolean,
    required: true,
    default: false,
  },
});

// Create and export the model
const NewsletterModel = mongoose.models.NewsletterSubscriber || 
  mongoose.model<NewsletterSubscriberDocument>('NewsletterSubscriber', NewsletterSubscriberSchema, 'newsletter');

export default NewsletterModel; 
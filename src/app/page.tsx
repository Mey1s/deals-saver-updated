import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { cache } from 'react';

// Import translations directly
import enCommon from '@/locales/en/common.json';
import heCommon from '@/locales/he/common.json';
import esCommon from '@/locales/es/common.json';

// Simple server-side translation without relying on cookies
// Just using default English translations
const t = enCommon.common;

export const metadata: Metadata = {
  title: `${t.title} - ${t.home}`,
  description: t.discoverDiscounts,
};

// Function to properly serialize MongoDB documents
const serializeDocument = (doc: any): IProduct => {
  const plainDoc = JSON.parse(JSON.stringify(doc));
  
  // Ensure _id is a string
  if (plainDoc._id) {
    plainDoc._id = plainDoc._id.toString();
  }
  
  return plainDoc as IProduct;
};

// Cache data fetching requests
const getCachedFeaturedProducts = cache(async () => {
  await connectDB();
  // Get products with highest discounts (max 6)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount images asin category') // Select only needed fields
    .sort({ discount: -1 })
    .limit(6)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
});

const getCachedNewProducts = cache(async () => {
  await connectDB();
  // Get newest products (max 8)
  const products = await ProductModel.find({})
    .select('title price originalPrice discount images asin category') // Select only needed fields
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();
    
  // Serialize products to plain objects
  return products.map(serializeDocument);
});

export default async function Home() {
  const [featuredProducts, newProducts] = await Promise.all([
    getCachedFeaturedProducts(),
    getCachedNewProducts(),
  ]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg">
        <div className="container mx-auto px-6 py-16 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold mb-4 text-primary dark:text-primary">
              {t.findAmazingDeals}
            </h1>
            <p className="text-lg mb-8 text-gray-700 dark:text-white">
              {t.discoverDiscounts}
            </p>
            <Link
              href="/products"
              className="bg-primary dark:bg-primary text-white dark:text-white font-semibold px-6 py-3 rounded-full inline-block hover:bg-primary-dark dark:hover:bg-primary-dark transition-colors"
            >
              {t.browseAllDeals}
            </Link>
          </div>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-primary/20 to-transparent dark:from-primary/10 dark:to-transparent">
          <div className="absolute inset-0 opacity-20">
            <Image
              src="/shopping-pattern.png"
              alt="Shopping pattern"
              fill
              className="object-cover"
              priority={false}
            />
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.featured}</h2>
          <Link 
            href="/products?sortBy=discount-desc" 
            className="text-primary hover:text-primary-dark dark:hover:text-primary-light"
          >
            {t.viewAll}
          </Link>
        </div>
        
        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-white py-10 text-center">
            {t.noFeaturedProducts}
          </p>
        )}
      </section>

      {/* New Arrivals */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.newItems}</h2>
          <Link 
            href="/products?sortBy=newest" 
            className="text-primary hover:text-primary-dark dark:hover:text-primary-light"
          >
            {t.viewAll}
          </Link>
        </div>
        
        {newProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-white py-10 text-center">
            {t.noNewProducts}
          </p>
        )}
      </section>

      {/* Call to Action */}
      <section className="bg-gray-100 dark:bg-gray-800 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          {t.neverMissDeal}
        </h2>
        <p className="mb-6 max-w-2xl mx-auto text-gray-700 dark:text-white">
          {t.joinCommunity}
        </p>
        <Link
          href="/products"
          className="bg-primary dark:bg-primary text-white dark:text-white font-semibold px-6 py-3 rounded-full inline-block hover:bg-primary-dark dark:hover:bg-primary-dark transition-colors"
        >
          {t.exploreAllDeals}
        </Link>
      </section>
    </div>
  );
}

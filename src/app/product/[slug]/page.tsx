import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { serializeDocument, serializeDocuments } from '@/lib/utils/mongodb';
import { enCommon } from '@/lib/translations/en';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

// Generate metadata for the page
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  // Await params before accessing it
  const resolvedParams = await Promise.resolve(params);
  const product = await getCachedProduct(resolvedParams.slug);
  
  if (!product) {
    return {
      title: enCommon.common.notFound,
    };
  }
  
  return {
    title: `${product.title} | ${enCommon.common.title}`,
    description: product.description.substring(0, 160),
    openGraph: {
      images: [product.images[0]],
    },
  };
}

// Cache the product data fetching
const getCachedProduct = cache(async (slug: string): Promise<IProduct | null> => {
  await connectDB();
  
  // Extract ASIN from the slug
  const asin = slug.split('-').pop() || '';
  
  // Fetch the product data
  const product = await ProductModel.findOne({ asin })
    .select('title price originalPrice discount images asin category description affiliateLink createdAt') // Select only needed fields
    .lean();
  
  return product ? serializeDocument<IProduct>(product) : null;
});

// Cache related products fetching
const getCachedRelatedProducts = cache(async (category: string, currentAsin: string) => {
  await connectDB();
  
  const products = await ProductModel.find({
    category,
    asin: { $ne: currentAsin }
  })
    .select('title price originalPrice discount images asin shortCode category') // Select only needed fields
    .limit(4)
    .lean();
  
  return serializeDocuments<IProduct>(products);
});

export default async function ProductPage({ params }: ProductPageProps) {
  // Await params before accessing it
  const resolvedParams = await Promise.resolve(params);
  const product = await getCachedProduct(resolvedParams.slug);
  
  if (!product) {
    notFound();
  }
  
  const relatedProducts = await getCachedRelatedProducts(product.category, product.asin);
  
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        {/* Product images */}
        <div className="sticky top-24">
          <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-sm">
            <Image
              src={product.images[0] || '/placeholder-product.jpg'}
              alt={product.title}
              width={600}
              height={600}
              className="w-full object-contain"
              priority={true}
            />
            
            {/* Image thumbnails if there are multiple images */}
            {product.images.length > 1 && (
              <div className="flex gap-2 mt-4 px-4 pb-4">
                {product.images.map((image: string, index: number) => (
                  <div 
                    key={index}
                    className="w-16 h-16 border border-gray-200 dark:border-gray-700 rounded cursor-pointer overflow-hidden"
                  >
                    <Image
                      src={image}
                      alt={`${product.title} - image ${index + 1}`}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Product details */}
        <div className="w-full overflow-hidden">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            {product.title}
          </h1>
          
          <div className="mt-3">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl tracking-tight text-gray-900 dark:text-white">
              ${product.price.toFixed(2)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <p className="ml-3 text-lg text-gray-500 dark:text-gray-200 line-through">
                  ${product.originalPrice.toFixed(2)}
                </p>
                <p className="ml-3 text-lg font-medium text-red-600 dark:text-red-400">
                  -{product.discount}%
                </p>
              </>
            )}
          </div>
          
          <div>
            <h2 className="text-sm font-medium text-gray-900 dark:text-white">Description</h2>

            <div
              className="mt-4 space-y-6 text-base text-gray-700 dark:text-gray-200"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
          
          <div className="flex gap-4 mb-8 mt-6">
            <a
              href={product.affiliateLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex justify-center items-center bg-primary hover:bg-primary-dark text-white dark:text-white font-semibold py-3 px-6 rounded-md transition-colors"
            >
              {enCommon.common.buyOnAmazon}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 ml-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </a>
          </div>
          
          {/* <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
            <div className="text-sm text-gray-600 dark:text-white">
              <p className="mb-2">• {enCommon.common.productIdLabel} {product.asin}</p>
              <p>• {enCommon.common.dealAddedOn} {new Date(product.createdAt).toLocaleDateString()}</p>
            </div>
          </div> */}
        </div>
      </div>
      
      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 sm:mt-24">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Related Products
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relProduct: IProduct) => {
              const relProductSlug = `${relProduct.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${relProduct.asin}`;
              return (
                <div key={relProduct._id} className="group relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow duration-200">
                  <Link href={`/product/${relProductSlug}`}>
                    <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <Image
                        src={relProduct.images[0] || '/placeholder-product.jpg'}
                        alt={relProduct.title}
                        width={300}
                        height={300}
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    
                    {relProduct.discount > 0 && (
                      <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                        -{relProduct.discount}%
                      </div>
                    )}
                  </Link>
                  
                  <div className="p-4">
                    <Link href={`/product/${relProductSlug}`}>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 min-h-[40px]">
                        {relProduct.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
                        {relProduct.category}
                      </p>
                    </Link>
                    
                    <div className="mt-2 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ${relProduct.price.toFixed(2)}
                        </p>
                        {relProduct.originalPrice && relProduct.originalPrice > relProduct.price && (
                          <p className="text-sm text-gray-500 dark:text-gray-200 line-through">
                            ${relProduct.originalPrice.toFixed(2)}
                          </p>
                        )}
                      </div>
                      
                      <a
                        href={relProduct.affiliateLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-dark transition-colors duration-200"
                      >
                        {enCommon.common.buyNow}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
} 
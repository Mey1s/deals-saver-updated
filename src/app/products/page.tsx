import { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { serializeDocuments } from '@/lib/utils/mongodb';

// Import translations directly for metadata
import enCommon from '@/locales/en/common.json';

export const metadata: Metadata = {
  title: `${enCommon.common.title} - ${enCommon.common.products}`,
  description: enCommon.common.discoverDiscounts,
};

export const revalidate = 3600; // Revalidate page every hour

interface ProductsPageProps {
  searchParams: {
    page?: string;
    category?: string;
    minDiscount?: string;
    search?: string;
    sortBy?: string;
  };
}

// Cache product data fetching
const getCachedProducts = cache(async (searchParams: ProductsPageProps['searchParams']) => {
  await connectDB();
  
  // Await searchParams before accessing it
  const resolvedSearchParams = await Promise.resolve(searchParams);
  
  const query: Record<string, any> = {};
  
  // Apply filters
  if (resolvedSearchParams?.category) {
    query.category = resolvedSearchParams.category;
  }
  
  if (resolvedSearchParams?.minDiscount) {
    query.discount = { $gte: parseInt(resolvedSearchParams.minDiscount) };
  }
  
  if (resolvedSearchParams?.search) {
    query.$text = { $search: resolvedSearchParams.search };
  }
  
  // Parse pagination parameters
  const page = parseInt(resolvedSearchParams?.page || '1');
  const limit = 12; // Products per page
  const skip = (page - 1) * limit;
  
  // Determine sort order
  let sort: Record<string, number> = { createdAt: -1 }; // Default sort: newest first
  
  if (resolvedSearchParams?.sortBy === 'price-asc') {
    sort = { price: 1 };
  } else if (resolvedSearchParams?.sortBy === 'price-desc') {
    sort = { price: -1 };
  } else if (resolvedSearchParams?.sortBy === 'discount-desc') {
    sort = { discount: -1 };
  }
  
  // Use Promise.all to run queries in parallel
  const [total, products] = await Promise.all([
    ProductModel.countDocuments(query),
    ProductModel.find(query)
      .select('title price originalPrice discount images asin category') // Select only needed fields
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
  ]);
  
  // Calculate pagination info
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;
  
  return {
    products: serializeDocuments<IProduct>(products),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage
    }
  };
});

// Cache categories data fetching
const getCachedCategories = cache(async () => {
  await connectDB();
  
  // Get all unique categories from products collection
  const categories = await ProductModel.aggregate([
    { $group: { _id: '$category' } },
    { $sort: { _id: 1 } }
  ]);
  
  // Return an array of simple strings to avoid passing MongoDB ObjectId
  return categories.map((item: { _id: string }) => item._id as string);
});

// Client component for the filters to use translations
import { ClientFilters } from '@/components/products/ClientFilters';

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  // Await searchParams before accessing it
  const resolvedSearchParams = await Promise.resolve(searchParams);
  
  // Get searchParams properties as separate variables to avoid using them directly
  const category = resolvedSearchParams?.category;
  const minDiscount = resolvedSearchParams?.minDiscount;
  const search = resolvedSearchParams?.search;
  const sortBy = resolvedSearchParams?.sortBy;
  const page = resolvedSearchParams?.page;
  
  // Fetch data in parallel
  const [productsData, categories] = await Promise.all([
    getCachedProducts(resolvedSearchParams),
    getCachedCategories()
  ]);
  
  const { products, pagination } = productsData;
  
  // Helper function to create page URLs
  const createPageUrl = (pageNum: number) => {
    const params = new URLSearchParams();
    
    if (category) {
      params.set('category', category);
    }
    
    if (minDiscount) {
      params.set('minDiscount', minDiscount);
    }
    
    if (search) {
      params.set('search', search);
    }
    
    if (sortBy) {
      params.set('sortBy', sortBy);
    }
    
    params.set('page', pageNum.toString());
    
    return `/products?${params.toString()}`;
  };
  
  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar with filters */}
      <ClientFilters 
        category={category}
        minDiscount={minDiscount}
        search={search}
        sortBy={sortBy}
        categories={categories}
      />
      
      {/* Products grid */}
      <div className="flex-1">
        {/* Products header */}
        <ClientProductsHeader 
          total={pagination.total}
          sortBy={sortBy}
          search={search}
          category={category}
        />
        
        {/* Products grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-10 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {enCommon.common.notFound}
            </p>
          </div>
        )}
        
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <ClientPagination 
            pagination={pagination}
            createPageUrl={createPageUrl}
          />
        )}
      </div>
    </div>
  );
}

// Import client components with translations
import { ClientProductsHeader } from '@/components/products/ClientProductsHeader';
import { ClientPagination } from '@/components/products/ClientPagination'; 
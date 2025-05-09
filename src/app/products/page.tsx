import { Metadata } from 'next';
import { cache } from 'react';
import ProductCard from '@/components/ProductCard';
import connectDB from '@/lib/db/connect';
import ProductModel, { IProduct } from '@/lib/db/models/product';
import { serializeDocuments } from '@/lib/utils/mongodb';
import enCommon from '@/locales/en/common.json';
import styles from './page.module.css';
// Import client components
import { ClientFilters } from '@/components/products/ClientFilters';
import { ClientProductsHeader } from '@/components/products/ClientProductsHeader';
import { ClientPagination } from '@/components/products/ClientPagination';

export const metadata: Metadata = {
  title: `${enCommon.common.title} - ${enCommon.common.products}`,
  description: enCommon.common.discoverDiscounts,
};

interface ProductsPageProps {
  searchParams: {
    page?: string;
    category?: string;
    minDiscount?: string;
    search?: string;
    sortBy?: string;
  };
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ProductsData {
  products: IProduct[];
  pagination: PaginationInfo;
}

// Cache product data fetching
const getCachedProducts = cache(
  async (searchParams: ProductsPageProps['searchParams']): Promise<ProductsData> => {
    try {
      await connectDB();
      
      const resolvedParams = await Promise.resolve(searchParams);
      
      const query: Record<string, any> = {};
      
      // Apply filters
      if (resolvedParams?.category) {
        query.category = resolvedParams.category;
      }
      
      if (resolvedParams?.minDiscount) {
        query.discount = { $gte: parseInt(resolvedParams.minDiscount) };
      }
      
      if (resolvedParams?.search) {
        query.$text = { $search: resolvedParams.search };
      }
      
      // Parse pagination parameters
      const pageNum = parseInt(resolvedParams?.page || '1');
      const limit = 12; // Products per page
      const skip = (pageNum - 1) * limit;
      
      // Determine sort order
      let sort: { [key: string]: 1 | -1 } = { createdAt: -1 }; // Default sort: newest first
      
      if (resolvedParams?.sortBy === 'price-asc') {
        sort = { price: 1 };
      } else if (resolvedParams?.sortBy === 'price-desc') {
        sort = { price: -1 };
      } else if (resolvedParams?.sortBy === 'discount-desc') {
        sort = { discount: -1 };
      }
      
      // Use Promise.all to run queries in parallel
      const [total, products] = await Promise.all([
        ProductModel.countDocuments(query),
        ProductModel.find(query)
          .select('title price originalPrice discount imageUrls videoUrls asin category affiliateLink')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean()
      ]);
      
      // Calculate pagination info
      const totalPages = Math.ceil(total / limit);
      const hasNextPage = pageNum < totalPages;
      const hasPrevPage = pageNum > 1;
      
      return {
        products: serializeDocuments<IProduct>(products),
        pagination: {
          page: pageNum,
          limit,
          total,
          totalPages,
          hasNextPage,
          hasPrevPage
        }
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      return {
        products: [],
        pagination: {
          page: 1,
          limit: 12,
          total: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false
        }
      };
    }
  }
);

// Cache categories data fetching
const getCachedCategories = cache(
  async (): Promise<string[]> => {
    try {
      await connectDB();
      
      // Get all unique categories from products collection
      const categories = await ProductModel.aggregate([
        { $group: { _id: '$category' } },
        { $sort: { _id: 1 } }
      ]);
      
      // Return an array of simple strings to avoid passing MongoDB ObjectId
      return categories.map((item: { _id: string }) => item._id);
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
);

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  // Await searchParams before accessing it
  const resolvedParams = await Promise.resolve(searchParams);
  
  // Destructure search parameters
  const { category, minDiscount, search, sortBy, page } = resolvedParams;
  
  // Fetch data in parallel
  const [productsData, categories] = await Promise.all([
    getCachedProducts(resolvedParams),
    getCachedCategories()
  ]);
  
  const { products, pagination } = productsData;
  
  // Helper function to create page URLs
  const createPageUrl = (pageNum: number): string => {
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
    <div className={styles.container}>
      {/* Filters */}
      <ClientFilters 
        category={category}
        minDiscount={minDiscount}
        search={search}
        sortBy={sortBy}
        categories={categories}
      />
      
      {/* Products grid */}
      <div className={styles.productsContent}>
        {/* Products header */}
        <ClientProductsHeader 
          total={pagination.total}
          sortBy={sortBy}
          search={search}
          category={category}
        />
        
        {/* Products grid */}
        {products.length > 0 ? (
          <div className={styles.productsGrid}>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyResults}>
            <p className={styles.emptyResultsText}>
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
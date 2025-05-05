import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import connectDB from "@/lib/db/connect";
import ProductModel, { IProduct } from "@/lib/db/models/product";
import { serializeDocument, serializeDocuments } from "@/lib/utils/mongodb";
import { formatAffiliateLinks } from "@/lib/utils";
import { enCommon } from "@/lib/translations/en";
import ProductClientWrapper from "@/components/ProductClientWrapper";
import dynamic from "next/dynamic";

// Dynamically import the client component
const ClientProductContent = dynamic(() => import("./client"), { ssr: true });

interface ProductPageProps {
  params: {
    slug: string;
  };
}

// Generate metadata for the page
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await getCachedProduct(params.slug);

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
const getCachedProduct = cache(
  async (slug: string): Promise<IProduct | null> => {
    try {
      await connectDB();

      // Extract ASIN from the slug
      const asin = slug.split("-").pop() || "";

      // Fetch the product data
      const product = await ProductModel.findOne({ asin })
        .select(
          "title price originalPrice discount images videos asin category description affiliateLinks createdAt"
        )
        .lean();

      return product ? serializeDocument<IProduct>(product) : null;
    } catch (error) {
      console.error("Error fetching product:", error);
      return null;
    }
  }
);

// Cache related products fetching
const getCachedRelatedProducts = cache(
  async (category: string, currentAsin: string): Promise<IProduct[]> => {
    try {
      await connectDB();

      const products = await ProductModel.find({
        category,
        asin: { $ne: currentAsin },
      })
        .select(
          "title price originalPrice discount images videos asin shortCode category affiliateLinks"
        )
        .limit(4)
        .lean();

      return serializeDocuments<IProduct>(products);
    } catch (error) {
      console.error("Error fetching related products:", error);
      return [];
    }
  }
);

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getCachedProduct(params.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getCachedRelatedProducts(
    product.category,
    product.asin
  );

  // Format all affiliate links
  const formattedAffiliateLinks = formatAffiliateLinks(
    Array.isArray(product.affiliateLinks) ? 
      product.affiliateLinks : 
      // Backward compatibility
      [(product as any).affiliateLink].filter(Boolean)
  );

  // Get the first link for the main button
  const primaryAffiliateLink = formattedAffiliateLinks.length > 0 ? 
    formattedAffiliateLinks[0] : 
    '';

  return (
    <ProductClientWrapper>
      <ClientProductContent 
        product={product} 
        relatedProducts={relatedProducts} 
        formattedAffiliateLinks={formattedAffiliateLinks}
        primaryAffiliateLink={primaryAffiliateLink}
      />
    </ProductClientWrapper>
  );
}

import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import connectDB from "@/lib/db/connect";
import ProductModel, { IProduct } from "@/lib/db/models/product";
import { serializeDocument, serializeDocuments } from "@/lib/utils/mongodb";
import { formatAffiliateLink } from "@/lib/utils";
import { enCommon } from "@/lib/translations/en";
import ProductClientWrapper from "@/components/ProductClientWrapper";
import ProductGallery from "@/components/ProductGallery";
import dynamic from "next/dynamic";
import { ProductAd } from "@/components/ads";
import styles from "./product.module.css";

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
  // Await params before accessing its properties
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug;
  const product = await getCachedProduct(slug);

  if (!product) {
    return {
      title: enCommon.common.notFound,
    };
  }

  return {
    title: `${product.title} | ${enCommon.common.title}`,
    description: product.description.substring(0, 160),
    openGraph: {
      images: [product.imageUrls[0]],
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
          "title price originalPrice discount imageUrls videoUrls asin category description affiliateLink createdAt"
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
          "title price originalPrice discount imageUrls videoUrls asin shortCode category affiliateLink"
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
  // Await params before accessing its properties
  const resolvedParams = await Promise.resolve(params);
  const slug = resolvedParams.slug;
  const product = await getCachedProduct(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getCachedRelatedProducts(
    product.category,
    product.asin
  );

  // Format the affiliate link
  const formattedAffiliateLink = formatAffiliateLink(product.affiliateLink);

  return (
    <ProductClientWrapper>
      <ClientProductContent 
        product={product} 
        relatedProducts={relatedProducts} 
        formattedAffiliateLink={formattedAffiliateLink}
      />
      <ProductAd />
    </ProductClientWrapper>
  );
}

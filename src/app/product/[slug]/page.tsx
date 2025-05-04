import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import connectDB from "@/lib/db/connect";
import ProductModel, { IProduct } from "@/lib/db/models/product";
import { serializeDocument, serializeDocuments } from "@/lib/utils/mongodb";
import { formatAffiliateLink } from "@/lib/utils";
import { enCommon } from "@/lib/translations/en";
import ProductClientWrapper from "../../../components/ProductClientWrapper";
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
const getCachedProduct = cache(
  async (slug: string): Promise<IProduct | null> => {
    await connectDB();

    // Extract ASIN from the slug
    const asin = slug.split("-").pop() || "";

    // Fetch the product data
    const product = await ProductModel.findOne({ asin })
      .select(
        "title price originalPrice discount images asin category description affiliateLink createdAt"
      ) // Select only needed fields
      .lean();

    return product ? serializeDocument<IProduct>(product) : null;
  }
);

// Cache related products fetching
const getCachedRelatedProducts = cache(
  async (category: string, currentAsin: string) => {
    await connectDB();

    const products = await ProductModel.find({
      category,
      asin: { $ne: currentAsin },
    })
      .select(
        "title price originalPrice discount images asin shortCode category"
      ) // Select only needed fields
      .limit(4)
      .lean();

    return serializeDocuments<IProduct>(products);
  }
);

export default async function ProductPage({ params }: ProductPageProps) {
  // Await params before accessing it
  const resolvedParams = await Promise.resolve(params);
  const product = await getCachedProduct(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getCachedRelatedProducts(
    product.category,
    product.asin
  );

  // Format the affiliate links
  const formattedAffiliateLink = formatAffiliateLink(product.affiliateLink);

  return (
    <ProductClientWrapper>
      <ClientProductContent 
        product={product} 
        relatedProducts={relatedProducts} 
        formattedAffiliateLink={formattedAffiliateLink} 
      />
    </ProductClientWrapper>
  );
}

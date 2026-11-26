import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminProduct } from '@/lib/admin/queries';
import { formatPrice, productHref } from '@/lib/products/format';
import { ASIN_PATTERN } from '@/lib/products/validate';
import { readCreatorsConfig } from '@/lib/amazon/creatorsApi';
import ProductForm from '@/components/admin/ProductForm';
import ProductQuickActions from '@/components/admin/ProductQuickActions';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Edit product' };
export const dynamic = 'force-dynamic';

const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default async function EditProductPage({ params }: { params: Promise<{ asin: string }> }) {
  const asin = (await params).asin.toUpperCase();
  if (!ASIN_PATTERN.test(asin)) notFound();
  const product = await getAdminProduct(asin);
  if (!product) notFound();
  const live = product.isActive !== false;

  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>
            <Link href="/admin/products">Products</Link> / <code>{asin}</code>
          </p>
          <h1 className={ui.clamp}>{product.title}</h1>
          <p className={ui.mutedText}>
            <span className={`${ui.pill} ${live ? ui.pillLive : ui.pillHidden}`}>{live ? 'Live' : 'Hidden'}</span>{' '}
            {product.source === 'amazon' ? 'Auto-imported' : 'Pinned'} · {formatPrice(product.price)} · added {dateTime.format(new Date(product.createdAt))}
            {product.priceUpdatedAt && <> · price checked {dateTime.format(new Date(product.priceUpdatedAt))}</>}
          </p>
        </div>
        <div className={ui.headActions}>
          {live && (
            <Link href={productHref(product)} target="_blank" rel="noopener" className="btn btn-ghost">
              View in store ↗
            </Link>
          )}
        </div>
      </header>

      <ProductQuickActions asin={asin} live={live} pinned={product.source !== 'amazon'} amazonEnabled={!('missing' in readCreatorsConfig())} />

      <ProductForm
        asin={asin}
        initial={{
          affiliateLink: product.affiliateLink,
          title: product.title,
          description: product.description,
          editorNote: product.editorNote ?? '',
          price: String(product.price),
          originalPrice: product.originalPrice ? String(product.originalPrice) : '',
          category: product.category,
          imageUrls: product.imageUrls.length ? product.imageUrls : [''],
          videoUrls: product.videoUrls ?? [],
        }}
      />
    </>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import ProductForm from '@/components/admin/ProductForm';
import ui from '@/components/admin/admin-ui.module.css';

export const metadata: Metadata = { title: 'Add product' };
export const dynamic = 'force-dynamic';

export default function AddProductPage() {
  return (
    <>
      <header className={ui.pageHead}>
        <div>
          <p className={ui.eyebrow}>Catalog</p>
          <h1>Add a product</h1>
          <p className={ui.mutedText}>
            Paste the affiliate link, fill in the details, and check the preview before publishing. Have Amazon API access?{' '}
            <Link href="/admin/import">Import by ASIN</Link> fills everything in for you.
          </p>
        </div>
      </header>
      <ProductForm />
    </>
  );
}

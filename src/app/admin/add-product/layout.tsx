import { Metadata } from 'next';
import enCommon from '@/locales/en/common.json';

export const metadata: Metadata = {
  title: `${enCommon.form.addAmazonProduct} - ${enCommon.common.title}`,
  description: 'Add a new Amazon product with a SiteStripe affiliate link',
};

export default function AddProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
} 
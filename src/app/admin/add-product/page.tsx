import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import AdminAddProductClient from './AdminAddProductClient';

export default async function AddProductPage() {
  // Check admin authentication
  const adminAuth = await requireAdmin();
  
  if (!adminAuth.ok) {
    redirect('/login?redirect=/admin/add-product');
  }

  return <AdminAddProductClient adminEmail={adminAuth.email} />;
}


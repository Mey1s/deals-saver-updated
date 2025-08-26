import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import AdminDashboard from './AdminDashboard';

export default async function AdminPage() {
  // Check admin authentication
  const adminAuth = await requireAdmin();
  
  if (!adminAuth.ok) {
    redirect('/login?redirect=/admin');
  }

  return <AdminDashboard adminEmail={adminAuth.email} />;
}

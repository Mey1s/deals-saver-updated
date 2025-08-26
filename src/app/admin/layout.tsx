import { ReactNode } from 'react';
import { Metadata } from 'next';
import ClientThemeWrapper from '@/components/ClientThemeWrapper';
import { I18nProvider } from '@/components/I18nProvider';
import AccessibilityManager from '@/components/AccessibilityManager';
import ClientSecurityProvider from '@/components/ClientSecurityProvider';

export const metadata: Metadata = {
  title: 'Admin Panel - Deal Whisperer',
  description: 'Administration panel for managing products and deals',
  robots: 'noindex, nofollow', // Prevent search engines from indexing admin pages
};

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="admin-layout">
      {children}
    </div>
  );
}

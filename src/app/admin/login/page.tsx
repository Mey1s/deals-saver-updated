'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to the main login page
    router.replace('/login');
  }, [router]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontFamily: 'Arial, sans-serif' 
    }}>
      <div style={{ textAlign: 'center' }}>
        <h2>Redirecting to Login...</h2>
        <p>If you are not redirected automatically, <a href="/login">click here</a>.</p>
      </div>
    </div>
  );
}

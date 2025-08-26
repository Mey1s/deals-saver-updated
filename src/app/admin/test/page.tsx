// Simple test page to verify admin routes work in production
export default function AdminTestPage() {
  return (
    <main style={{ padding: '2rem', maxWidth: 960, margin: '0 auto' }}>
      <h1>Admin Route Test</h1>
      <p>✅ This admin route is working!</p>
      <p>Environment: {process.env.NODE_ENV}</p>
      <p>Timestamp: {new Date().toISOString()}</p>
      
      <div style={{ marginTop: '2rem' }}>
        <h2>Links to test:</h2>
        <ul>
          <li><a href="/admin/add-product">Admin Add Product</a></li>
          <li><a href="/admin/debug">Admin Debug</a></li>
          <li><a href="/login">Login Page</a></li>
        </ul>
      </div>
      
      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        background: '#f8f9fa', 
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h3>Production Debugging</h3>
        <p>If /admin/add-product returns 404, but this page works, the issue is likely:</p>
        <ul>
          <li>Missing environment variables</li>
          <li>Database connection issues</li>
          <li>Component import/build issues</li>
        </ul>
      </div>
    </main>
  );
}

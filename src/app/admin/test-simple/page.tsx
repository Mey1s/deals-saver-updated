// Simple test page without authentication requirements
export default function SimpleTestPage() {
  return (
    <div style={{ padding: '2rem', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1>Admin Test Page</h1>
      <p>If you can see this page, the admin routes are working.</p>
      <p>Current time: {new Date().toISOString()}</p>
      <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'white', border: '1px solid #ccc' }}>
        <h2>Environment Info:</h2>
        <p>NODE_ENV: {process.env.NODE_ENV}</p>
        <p>This page does not require authentication - it should always be accessible.</p>
      </div>
    </div>
  );
}

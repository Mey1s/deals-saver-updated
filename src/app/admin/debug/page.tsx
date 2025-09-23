import { Suspense } from 'react';

// Simple debug page without complex dependencies
function AdminDebugContent() {
	return (
		<main style={{ padding: '2rem', maxWidth: 960, margin: '0 auto' }}>
			<h1>Admin Debug - Simple Version</h1>
			<p>✅ Admin debug route is working!</p>
			
			<div style={{ 
				background: '#f5f5f5', 
				padding: '1rem', 
				borderRadius: '8px',
				fontFamily: 'monospace',
				marginTop: '1rem'
			}}>
				<h2>Basic Environment Info</h2>
				<p><strong>NODE_ENV:</strong> {process.env.NODE_ENV || 'undefined'}</p>
				<p><strong>Timestamp:</strong> {new Date().toISOString()}</p>
				<p><strong>Route Status:</strong> Working ✅</p>
			</div>
			
			<div style={{ 
				background: '#f0f8ff', 
				padding: '1rem', 
				borderRadius: '8px',
				marginTop: '1rem'
			}}>
				<h2>Next Steps</h2>
				<p>If you can see this page, the admin routing is working in production.</p>
				<p>The 404 issue was likely due to complex dependencies or authentication.</p>
			</div>

			<div style={{ marginTop: '2rem' }}>
				<h3>Test Routes:</h3>
				<div style={{ margin: '1rem 0' }}>
					<a href="/admin/add-product" style={{
						background: '#007bff',
						color: 'white',
						padding: '0.5rem 1rem',
						borderRadius: '4px',
						textDecoration: 'none',
						marginRight: '1rem'
					}}>
						Admin Add Product
					</a>
					<a href="/admin/test" style={{
						background: '#28a745',
						color: 'white',
						padding: '0.5rem 1rem',
						borderRadius: '4px',
						textDecoration: 'none',
						marginRight: '1rem'
					}}>
						Admin Test
					</a>
					<a href="/login" style={{
						background: '#6c757d',
						color: 'white',
						padding: '0.5rem 1rem',
						borderRadius: '4px',
						textDecoration: 'none'
					}}>
						Login Page
					</a>
				</div>
			</div>
		</main>
	);
}

export default function AdminDebugPage() {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<AdminDebugContent />
		</Suspense>
	);
}

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">Page Not Found</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/"
        className="bg-primary hover:bg-primary-dark text-white dark:text-white font-semibold py-2 px-6 rounded-md transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
} 
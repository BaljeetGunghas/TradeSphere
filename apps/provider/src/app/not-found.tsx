import Link from 'next/link';
import { Button } from '@/components/UI';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center space-y-6">
        <div>
          <h1 className="text-6xl font-bold text-primary-600 dark:text-primary-400">404</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mt-2">Page not found</p>
        </div>
        <p className="text-gray-500 dark:text-gray-500 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

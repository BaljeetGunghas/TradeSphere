'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="mt-4 text-lg font-medium text-gray-900 dark:text-white text-center">
            Page Error
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 text-center">
            {error.message || 'An error occurred while rendering this page.'}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => reset()}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Try again
            </button>
            <button
              onClick={() => (window.location.href = '/dashboard')}
              className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
            >
              Go home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

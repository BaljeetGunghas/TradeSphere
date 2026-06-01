'use client';

import { AlertTriangle } from 'lucide-react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
          <div className="max-w-md w-full">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="mt-4 text-lg font-medium text-gray-900 dark:text-white text-center">
                Application Error
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 text-center">
                A critical error occurred. Please try refreshing the page.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => reset()}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                >
                  Try again
                </button>
                <button
                  onClick={() => (window.location.href = '/login')}
                  className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
                >
                  Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

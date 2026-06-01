import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { TokenRefreshManager } from '@/components/TokenRefreshManager';

export const metadata: Metadata = {
  title: 'TradeSphere - Trading & Portfolio Management',
  description: 'Complete trading and portfolio management platform with AI insights',
  icons: { icon: '/favicon.ico' },
  // Security headers as metadata
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect to API for faster requests */}
        <link
          rel="preconnect"
          href={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}
        />
        {/* DNS prefetch disabled for privacy - see X-DNS-Prefetch-Control header */}
      </head>
      <body className="bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Providers>
          <ErrorBoundary>
            <TokenRefreshManager />
            {children}
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}

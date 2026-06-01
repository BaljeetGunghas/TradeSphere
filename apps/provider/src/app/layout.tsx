import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TradeSphere Provider',
  description: 'Service provider platform for managing clients and trading',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        {children}
      </body>
    </html>
  );
}

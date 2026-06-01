'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { Header, type HeaderProps } from './Header';

interface LayoutProps {
  children: React.ReactNode;
  header?: HeaderProps;
}

export function Layout({ children, header }: LayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Header {...header} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

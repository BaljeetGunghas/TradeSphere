'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { Plus } from 'lucide-react';
import { useWatchlists } from '@/hooks/api';
import { ListSkeleton } from '@/components/Skeletons';

export default function WatchlistPage() {
  const { data: watchlists = [], isLoading, error } = useWatchlists();

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Watchlists',
          subtitle: 'Track your favorite instruments',
        }}
      >
        <ListSkeleton count={5} />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Watchlists',
        subtitle: `${watchlists.length} watchlist${watchlists.length !== 1 ? 's' : ''}`,
        action: (
          <Button size="md">
            <Plus size={18} /> New Watchlist
          </Button>
        ),
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {watchlists.length === 0 ? (
          <Card className="col-span-full">
            <CardBody className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No watchlists created yet</p>
              <Button variant="primary" size="md">
                Create Your First Watchlist
              </Button>
            </CardBody>
          </Card>
        ) : (
          watchlists.map((watchlist) => (
            <Card key={watchlist.id}>
              <CardHeader>
                <CardTitle className="truncate">{watchlist.name}</CardTitle>
              </CardHeader>
              <CardBody className="space-y-4">
                {watchlist.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">{watchlist.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {watchlist.items.length} item{watchlist.items.length !== 1 ? 's' : ''}
                  </span>
                  {watchlist.isPublic && (
                    <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs rounded-full font-semibold">
                      Public
                    </span>
                  )}
                </div>
              </CardBody>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}

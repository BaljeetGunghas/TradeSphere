'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { ChartSkeleton } from '@/components/Skeletons';

export default function AnalyticsPage() {
  const isLoading = false;

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Analytics',
          subtitle: 'Deep insights into your portfolio performance',
        }}
      >
        <div className="space-y-6">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Analytics',
        subtitle: 'Deep insights into your portfolio performance',
      }}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Performance Over Time</CardTitle>
            </CardHeader>
            <CardBody className="h-80 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">Chart placeholder - Ready for implementation</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risk Metrics</CardTitle>
            </CardHeader>
            <CardBody className="h-80 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">Risk analysis placeholder</p>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sector Allocation</CardTitle>
          </CardHeader>
          <CardBody className="h-80 flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400">Sector breakdown placeholder</p>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
}

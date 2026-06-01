'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function TradingPage() {
  return (
    <Layout
      header={{
        title: 'Trading',
        subtitle: 'Monitor orders, executions, and portfolio performance',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Trading Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Trading management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

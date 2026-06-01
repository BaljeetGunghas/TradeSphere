'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function TradingPage() {
  return (
    <Layout
      header={{
        title: 'Trading',
        subtitle: 'Monitor client orders and executions',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Trading Activity</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Trading monitoring interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function CommissionPage() {
  return (
    <Layout
      header={{
        title: 'Commission',
        subtitle: 'Track your earnings and payments',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Commission Tracking</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Commission management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

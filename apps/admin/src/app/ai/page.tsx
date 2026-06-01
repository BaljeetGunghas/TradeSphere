'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function AIPage() {
  return (
    <Layout
      header={{
        title: 'AI',
        subtitle: 'Monitor AI assistant and recommendations',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>AI Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          AI management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

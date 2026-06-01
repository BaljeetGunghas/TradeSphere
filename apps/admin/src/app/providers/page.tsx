'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function ProvidersPage() {
  return (
    <Layout
      header={{
        title: 'Providers',
        subtitle: 'Manage service providers and their configurations',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Providers Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Provider management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

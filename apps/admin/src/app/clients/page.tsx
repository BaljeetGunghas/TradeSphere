'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function ClientsPage() {
  return (
    <Layout
      header={{
        title: 'Clients',
        subtitle: 'Manage platform clients and their activities',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Clients Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Clients management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

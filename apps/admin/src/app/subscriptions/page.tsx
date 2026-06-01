'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function SubscriptionsPage() {
  return (
    <Layout
      header={{
        title: 'Subscriptions',
        subtitle: 'Monitor and manage subscription plans and user subscriptions',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Subscriptions Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Subscriptions management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

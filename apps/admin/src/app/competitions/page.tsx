'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function CompetitionsPage() {
  return (
    <Layout
      header={{
        title: 'Competitions',
        subtitle: 'Manage trading competitions and leaderboards',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Competitions Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Competitions management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

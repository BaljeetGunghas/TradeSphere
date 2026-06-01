'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function LearningPage() {
  return (
    <Layout
      header={{
        title: 'Learning',
        subtitle: 'Manage courses, lessons, and learning progress',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Learning Management</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Learning management interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

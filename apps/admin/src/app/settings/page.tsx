'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function SettingsPage() {
  return (
    <Layout
      header={{
        title: 'Settings',
        subtitle: 'Configure system settings and preferences',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Settings interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

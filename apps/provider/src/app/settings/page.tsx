'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

export default function SettingsPage() {
  return (
    <Layout
      header={{
        title: 'Settings',
        subtitle: 'Configure your provider settings',
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Provider Settings</CardTitle>
        </CardHeader>
        <CardBody className="text-gray-500 dark:text-gray-400">
          Settings configuration interface coming soon
        </CardBody>
      </Card>
    </Layout>
  );
}

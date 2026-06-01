'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { Plus, Download } from 'lucide-react';
import { ListSkeleton } from '@/components/Skeletons';

export default function ReportsPage() {
  const isLoading = false;
  const reports: any[] = [];

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Reports',
          subtitle: 'Generate and view your portfolio reports',
        }}
      >
        <ListSkeleton count={6} />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Reports',
        subtitle: 'Generate and view your portfolio reports',
        action: (
          <Button size="md">
            <Plus size={18} /> Generate Report
          </Button>
        ),
      }}
    >
      <Card>
        <CardBody>
          {reports.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No reports available</p>
              <Button variant="primary">Generate Your First Report</Button>
            </div>
          ) : (
            <div className="space-y-3 divide-y divide-gray-200 dark:divide-gray-700">
              {reports.map((report: any) => (
                <div key={report.id} className="p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{report.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{report.generatedAt}</p>
                  </div>
                  <Button size="sm" variant="ghost">
                    <Download size={18} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </Layout>
  );
}

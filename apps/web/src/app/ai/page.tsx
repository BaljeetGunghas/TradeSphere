'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { Brain } from 'lucide-react';

export default function AIAssistantPage() {
  return (
    <Layout
      header={{
        title: 'AI Assistant',
        subtitle: 'Get intelligent insights and recommendations',
      }}
    >
      <div className="space-y-6">
        <Card>
          <CardBody className="text-center py-16">
            <Brain className="w-16 h-16 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              AI Assistant Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Our intelligent AI assistant will provide personalized trading insights and recommendations
            </p>
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Insights</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Get real-time market insights and analysis
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recommendations</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Receive personalized trading recommendations
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Risk Analysis</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Analyze and manage portfolio risks
              </p>
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { Plus } from 'lucide-react';
import { usePortfolios } from '@/hooks/api';
import { DashboardSkeleton } from '@/components/Skeletons';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { Permission, PermissionGuard } from '@/lib/permissions';

export default function PortfolioPage() {
  const { data: portfolios = [], isLoading, error } = usePortfolios();

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Portfolios',
          subtitle: 'Manage your investment portfolios',
        }}
      >
        <DashboardSkeleton />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Portfolios',
        subtitle: `${portfolios.length} active portfolio${portfolios.length !== 1 ? 's' : ''}`,
        action: (
          <Permission.PermissionGuard
            permissions={Permission.EDIT_PORTFOLIO}
            fallback={null}
          >
            <Button size="md">
              <Plus size={18} /> New Portfolio
            </Button>
          </Permission.PermissionGuard>
        ),
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolios.length === 0 ? (
          <Card className="col-span-full">
            <CardBody className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No portfolios found</p>
              <Button variant="primary" size="md">
                Create Your First Portfolio
              </Button>
            </CardBody>
          </Card>
        ) : (
          portfolios.map((portfolio) => (
            <Card key={portfolio.id}>
              <CardHeader>
                <CardTitle className="truncate">{portfolio.name}</CardTitle>
              </CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Market Value</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(portfolio.marketValue)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Gain/Loss</p>
                    <p
                      className={`font-semibold ${
                        portfolio.gainLoss >= 0
                          ? 'text-success-600'
                          : 'text-danger-600'
                      }`}
                    >
                      {formatPercent(portfolio.gainLossPercent, 1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">XIRR</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatPercent(portfolio.xirr, 1)}
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}

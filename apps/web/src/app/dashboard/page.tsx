'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { TrendingUp, Briefcase, DollarSign, BarChart3, Plus } from 'lucide-react';
import { usePortfolios } from '@/hooks/api';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { DashboardSkeleton, MetricCardSkeleton } from '@/components/Skeletons';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: { value: number; positive: boolean };
}

function MetricCard({ title, value, icon, color, trend }: MetricCardProps) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
          {trend && (
            <p className={`text-xs mt-2 ${trend.positive ? 'text-success-600' : 'text-danger-600'}`}>
              {trend.positive ? '+' : '-'}{formatPercent(Math.abs(trend.value), 1)} vs last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      </CardBody>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: portfolios = [], isLoading, error } = usePortfolios();

  const totalValue = portfolios.reduce((sum, p) => sum + p.marketValue, 0);
  const totalGainLoss = portfolios.reduce((sum, p) => sum + p.gainLoss, 0);
  const totalCapital = portfolios.reduce((sum, p) => sum + p.totalCapital, 0);

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Dashboard',
          subtitle: 'Welcome to your trading dashboard',
        }}
      >
        <DashboardSkeleton />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout
        header={{
          title: 'Dashboard',
          subtitle: 'Welcome to your trading dashboard',
        }}
      >
        <Card>
          <CardBody className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Failed to load dashboard data
            </p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardBody>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Dashboard',
        subtitle: `${portfolios.length} portfolio${portfolios.length !== 1 ? 's' : ''}`,
        action: <Button size="md"><Plus size={18} /> New Order</Button>,
      }}
    >
      <div className="space-y-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Portfolio Value"
            value={formatCurrency(totalValue)}
            icon={<Briefcase className="text-white" size={24} />}
            color="bg-primary-600"
            trend={{ value: 5.2, positive: true }}
          />
          <MetricCard
            title="Total Gain/Loss"
            value={formatCurrency(totalGainLoss)}
            icon={<DollarSign className="text-white" size={24} />}
            color="bg-success-600"
            trend={{ value: 3.1, positive: true }}
          />
          <MetricCard
            title="Today's Return"
            value={formatPercent(2.3)}
            icon={<TrendingUp className="text-white" size={24} />}
            color="bg-blue-600"
          />
          <MetricCard
            title="Active Orders"
            value="8"
            icon={<BarChart3 className="text-white" size={24} />}
            color="bg-purple-600"
          />
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Portfolio Performance</CardTitle>
            </CardHeader>
            <CardBody className="h-64 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">
                Chart placeholder - Ready for Recharts integration
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Asset Allocation</CardTitle>
            </CardHeader>
            <CardBody className="h-64 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">Allocation chart placeholder</p>
            </CardBody>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="text-center py-8">
                {portfolios.length > 0 ? (
                  <p className="text-gray-500 dark:text-gray-400">
                    {portfolios[0].id && `Portfolio: ${portfolios[0].name || 'Default'}`}
                  </p>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No portfolios found</p>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Holdings</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">Holdings will load when data is available</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

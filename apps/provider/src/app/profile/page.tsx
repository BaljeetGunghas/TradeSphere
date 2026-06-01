'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Badge } from '@/components/UI';
import { useProviderAuthStore } from '@/lib/store';
import { formatDate, formatNumber } from '@/lib/utils';

export default function ProfilePage() {
  const provider = useProviderAuthStore((state) => state.provider);

  if (!provider) {
    return (
      <Layout header={{ title: 'Profile' }}>
        <Card>
          <CardBody>Loading profile...</CardBody>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Profile',
        subtitle: 'Manage your provider profile and settings',
      }}
    >
      <div className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Provider Information</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Business Name</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.businessName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Display Name</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.displayName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Provider Code</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.providerCode}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Experience</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.experienceYears} years</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Rating</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatNumber(provider.rating, 1)} / 5</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Website</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.website || '-'}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Subscription & Capacity */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription & Capacity</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Subscription Plan</p>
                <div className="mt-2">
                  <Badge variant="info">{provider.subscriptionPlan}</Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Client Capacity</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {provider.activeClientCount} / {provider.clientLimit}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Commission Type</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{provider.commissionType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Commission Value</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {provider.commissionValue}{provider.commissionType === 'PERCENTAGE' ? '%' : '₹'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Status Information */}
        <Card>
          <CardHeader>
            <CardTitle>Account Status</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                <div className="mt-2">
                  <Badge variant="success">{provider.status.toUpperCase()}</Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Verification</p>
                <div className="mt-2">
                  <Badge variant={provider.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}>
                    {provider.verificationStatus}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">KYC Status</p>
                <div className="mt-2">
                  <Badge variant={provider.kycStatus === 'APPROVED' ? 'success' : 'warning'}>
                    {provider.kycStatus}
                  </Badge>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Specializations */}
        {provider.specializations?.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Specializations</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-2">
                {provider.specializations.map((spec, idx) => (
                  <Badge key={idx} variant="info">
                    {spec}
                  </Badge>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Bio */}
        {provider.bio && (
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 dark:text-gray-400">{provider.bio}</p>
            </CardBody>
          </Card>
        )}

        {/* Created/Updated */}
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Created: {formatDate(provider.createdAt)}
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Updated: {formatDate(provider.updatedAt)}
            </p>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
}

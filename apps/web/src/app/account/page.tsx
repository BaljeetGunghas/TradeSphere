'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { useUserProfile, useUpdateUserProfile } from '@/hooks/api';
import { FormSkeleton } from '@/components/Skeletons';

export default function AccountPage() {
  const { data: user, isLoading } = useUserProfile();
  const updateProfile = useUpdateUserProfile();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    riskProfile: '',
    investmentExperience: '',
  });

  React.useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        riskProfile: user.riskProfile,
        investmentExperience: user.investmentExperience,
      });
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(formData);
  };

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Account Settings',
          subtitle: 'Manage your account',
        }}
      >
        <FormSkeleton />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Account Settings',
        subtitle: 'Manage your profile and preferences',
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardBody>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">First Name</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                      className="input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Risk Profile</label>
                    <select
                      value={formData.riskProfile}
                      onChange={(e) => setFormData((prev) => ({ ...prev, riskProfile: e.target.value }))}
                      className="input"
                    >
                      <option>CONSERVATIVE</option>
                      <option>MODERATE</option>
                      <option>AGGRESSIVE</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Investment Experience</label>
                    <select
                      value={formData.investmentExperience}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, investmentExperience: e.target.value }))
                      }
                      className="input"
                    >
                      <option>BEGINNER</option>
                      <option>INTERMEDIATE</option>
                      <option>EXPERT</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" variant="primary" loading={updateProfile.isPending}>
                  Save Changes
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account Status</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">KYC Status</p>
                <p className="font-semibold text-gray-900 dark:text-white">{user?.kycStatus}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Account Status</p>
                <p className="font-semibold text-gray-900 dark:text-white">{user?.accountStatus}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                <p className="font-semibold text-gray-900 dark:text-white break-all">{user?.email}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

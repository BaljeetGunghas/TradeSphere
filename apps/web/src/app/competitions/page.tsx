'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { Trophy, Plus } from 'lucide-react';
import { ListSkeleton } from '@/components/Skeletons';

export default function CompetitionsPage() {
  const isLoading = false;
  const competitions: any[] = [];

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Competitions',
          subtitle: 'Participate in trading competitions',
        }}
      >
        <ListSkeleton count={5} />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Competitions',
        subtitle: 'Participate in trading competitions',
        action: (
          <Button size="md">
            <Plus size={18} /> Join Competition
          </Button>
        ),
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {competitions.length === 0 ? (
          <Card className="col-span-full">
            <CardBody className="text-center py-12">
              <Trophy className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">No active competitions at the moment</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Check back soon for new competitions</p>
            </CardBody>
          </Card>
        ) : (
          competitions.map((competition) => (
            <Card key={competition.id}>
              <CardHeader>
                <CardTitle className="truncate">{competition.name}</CardTitle>
              </CardHeader>
              <CardBody className="space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">{competition.description}</p>
                <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Participants</p>
                    <p className="font-semibold text-gray-900 dark:text-white">0</p>
                  </div>
                  <Button size="sm" variant="primary">
                    Join
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}

'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { Book } from 'lucide-react';
import { ListSkeleton } from '@/components/Skeletons';

export default function LearningPage() {
  const isLoading = false;
  const courses: any[] = [];

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Learning Center',
          subtitle: 'Improve your trading skills',
        }}
      >
        <ListSkeleton count={6} />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Learning Center',
        subtitle: 'Improve your trading skills',
      }}
    >
      <div className="space-y-8">
        {courses.length === 0 ? (
          <Card>
            <CardBody className="text-center py-16">
              <Book className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Learning Content Coming Soon
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Courses and educational content will be available soon
              </p>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id}>
                <CardHeader>
                  <CardTitle className="truncate">{course.title}</CardTitle>
                </CardHeader>
                <CardBody>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {course.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {course.lessons} lessons
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {course.duration}
                    </span>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

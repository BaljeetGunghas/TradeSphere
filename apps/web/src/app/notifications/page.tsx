'use client';

import React from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/UI';
import { useNotifications, useMarkAllNotificationsAsRead } from '@/hooks/api';
import { ListSkeleton } from '@/components/Skeletons';
import { formatRelativeDate } from '@/lib/utils';

export default function NotificationsPage() {
  const { data: notifications = [], isLoading } = useNotifications();
  const markAllRead = useMarkAllNotificationsAsRead();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (isLoading) {
    return (
      <Layout
        header={{
          title: 'Notifications',
          subtitle: 'Your notifications and alerts',
        }}
      >
        <ListSkeleton count={8} />
      </Layout>
    );
  }

  return (
    <Layout
      header={{
        title: 'Notifications',
        subtitle: `${notifications.length} notification${notifications.length !== 1 ? 's' : ''}`,
        action:
          unreadCount > 0 ? (
            <Button size="md" variant="secondary" onClick={() => markAllRead.mutate()}>
              Mark All Read
            </Button>
          ) : null,
      }}
    >
      <Card>
        <CardBody>
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-1 divide-y divide-gray-200 dark:divide-gray-700">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                    !notification.isRead ? 'bg-primary-50 dark:bg-primary-900/10' : ''
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full mt-2"
                      style={{
                        backgroundColor: notification.isRead ? '#d1d5db' : '#3b82f6',
                      }}
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {notification.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        {formatRelativeDate(notification.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${
                        notification.type === 'SUCCESS'
                          ? 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400'
                          : notification.type === 'ERROR'
                          ? 'bg-danger-100 dark:bg-danger-900/30 text-danger-700 dark:text-danger-400'
                          : notification.type === 'WARNING'
                          ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {notification.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </Layout>
  );
}

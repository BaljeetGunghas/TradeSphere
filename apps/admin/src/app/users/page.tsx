'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button, Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell, Badge } from '@/components/UI';
import { useAsync } from '@/hooks/useAsync';
import { getAPIClient } from '@/lib/api';
import { formatDate, formatRelativeDate, truncate, getStatusColor, getStatusBadge } from '@/lib/utils';
import { PaginatedResponse } from '@/types/admin';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  createdAt: string;
  lastLogin?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, loading, refetch } = useAsync(async () => {
    const api = getAPIClient();
    const response = await api.get<PaginatedResponse<User>>('/admin/users', {
      params: { page, limit: 20, search: searchQuery },
    });
    return response.data;
  });

  useEffect(() => {
    if (data) setUsers(data.data);
  }, [data]);

  return (
    <Layout
      header={{
        title: 'Users',
        subtitle: 'Manage platform users and their roles',
        action: <Button size="md">
          <Plus size={18} />
          Add User
        </Button>,
      }}
    >
      <div className="space-y-6">
        {/* Search */}
        <Card>
          <CardBody>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="input pl-10"
                />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
          </CardHeader>
          <CardBody className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Name</TableHeaderCell>
                  <TableHeaderCell>Email</TableHeaderCell>
                  <TableHeaderCell>Role</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Last Login</TableHeaderCell>
                  <TableHeaderCell>Joined</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.firstName} {user.lastName}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="info">{user.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">{getStatusBadge(user.status)}</Badge>
                      </TableCell>
                      <TableCell>{user.lastLogin ? formatRelativeDate(user.lastLogin) : '-'}</TableCell>
                      <TableCell>{formatDate(user.createdAt)}</TableCell>
                      <TableCell>
                        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">View</button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
}

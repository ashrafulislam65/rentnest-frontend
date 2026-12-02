'use client';

import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminProperties, useAdminRentals, useAdminUsers } from '@/hooks/useAdmin';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#e0a12e',
  APPROVED: '#3b82f6',
  REJECTED: '#dc2626',
  ACTIVE: '#16a34a',
  COMPLETED: '#6b7280',
};

const ROLE_COLORS: Record<string, string> = {
  TENANT: '#3b82f6',
  LANDLORD: '#c2410c',
  ADMIN: '#1a1a1a',
};

function AdminAnalyticsContent() {
  const { data: users, isLoading: usersLoading } = useAdminUsers();
  const { data: properties, isLoading: propertiesLoading } = useAdminProperties();
  const { data: rentals, isLoading: rentalsLoading } = useAdminRentals();

  const isLoading = usersLoading || propertiesLoading || rentalsLoading;

  const rentalStatusCounts = ['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'COMPLETED'].map((status) => ({
    status,
    count: rentals?.filter((r) => r.status === status).length ?? 0,
  }));

  const roleCounts = ['TENANT', 'LANDLORD', 'ADMIN'].map((role) => ({
    name: role,
    value: users?.filter((u) => u.role === role).length ?? 0,
  }));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Platform Analytics</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Users</p>
            {isLoading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="font-display text-3xl">{users?.length ?? 0}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Properties</p>
            {isLoading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="font-display text-3xl">{properties?.length ?? 0}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Rentals</p>
            {isLoading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="font-display text-3xl">{rentals?.length ?? 0}</p>}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Rentals by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-64 w-full" />}
            {!isLoading && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={rentalStatusCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 13 }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {rentalStatusCounts.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Users by Role</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-64 w-full" />}
            {!isLoading && (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={roleCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {roleCounts.map((entry) => (
                      <Cell key={entry.name} fill={ROLE_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <AdminAnalyticsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
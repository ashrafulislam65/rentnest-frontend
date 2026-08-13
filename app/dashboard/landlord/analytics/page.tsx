'use client';

import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLandlordProperties } from '@/hooks/useProperties';
import { useLandlordRequests } from '@/hooks/useRentals';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#e0a12e',
  APPROVED: '#3b82f6',
  REJECTED: '#dc2626',
  ACTIVE: '#16a34a',
  COMPLETED: '#6b7280',
};

function LandlordAnalyticsContent() {
  const { data: properties, isLoading: propertiesLoading } = useLandlordProperties();
  const { data: requests, isLoading: requestsLoading } = useLandlordRequests();

  const statusCounts = ['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'COMPLETED'].map((status) => ({
    status,
    count: requests?.filter((r) => r.status === status).length ?? 0,
  }));

  const availabilityData = [
    { name: 'Available', value: properties?.filter((p) => p.isAvailable).length ?? 0 },
    { name: 'Unavailable', value: properties?.filter((p) => !p.isAvailable).length ?? 0 },
  ];

  const isLoading = propertiesLoading || requestsLoading;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Requests by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-64 w-full" />}
            {!isLoading && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={statusCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))', fontSize: 13 }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {statusCounts.map((entry) => (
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
            <CardTitle>Property Availability</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && <Skeleton className="h-64 w-full" />}
            {!isLoading && (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={availabilityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    <Cell fill="#16a34a" />
                    <Cell fill="#9ca3af" />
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

export default function LandlordAnalyticsPage() {
  return (
    <RoleGuard role="LANDLORD">
      <DashboardShell role="LANDLORD">
        <LandlordAnalyticsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
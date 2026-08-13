'use client';

import { useState } from 'react';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/shared/Pagination';
import { useAdminProperties } from '@/hooks/useAdmin';
import { formatCurrency } from '@/lib/utils';

const PAGE_SIZE = 10;

function AdminPropertiesContent() {
  const { data: properties, isLoading } = useAdminProperties();
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil((properties?.length ?? 0) / PAGE_SIZE));
  const paginated = properties?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">All Properties</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Listings</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-64 w-full" />}
          {!isLoading && properties?.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No properties listed yet.</p>
          )}
          {!isLoading && paginated && paginated.length > 0 && (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2">Title</th>
                    <th className="py-2">Location</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="py-3">{p.title}</td>
                      <td className="py-3">{p.location}</td>
                      <td className="py-3">{formatCurrency(p.price)}</td>
                      <td className="py-3">
                        <Badge variant={p.isAvailable ? 'green' : 'gray'}>
                          {p.isAvailable ? 'Available' : 'Unavailable'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminPropertiesPage() {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <AdminPropertiesContent />
      </DashboardShell>
    </RoleGuard>
  );
}
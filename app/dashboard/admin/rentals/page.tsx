'use client';

import { useState } from 'react';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Pagination } from '@/components/shared/Pagination';
import { useAdminRentals } from '@/hooks/useAdmin';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

const PAGE_SIZE = 10;

function AdminRentalsContent() {
  const { data: rentals, isLoading } = useAdminRentals();
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil((rentals?.length ?? 0) / PAGE_SIZE));
  const paginated = rentals?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">All Rental Requests</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Rentals</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-64 w-full" />}
          {!isLoading && rentals?.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No rental requests yet.</p>
          )}
          {!isLoading && paginated && paginated.length > 0 && (
            <>
              <div className="divide-y divide-border">
                {paginated.map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{r.property?.title ?? 'Property'}</p>
                      <p className="text-sm text-muted-foreground">
                        {r.tenant?.name ?? 'Tenant'} · {formatDate(r.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link href={`/dashboard/admin/rentals/${r.id}`} className="text-sm text-accent hover:underline">
                        Timeline
                      </Link>
                      <StatusBadge status={r.status} />
                    </div>
                  </div>
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminRentalsPage() {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <AdminRentalsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
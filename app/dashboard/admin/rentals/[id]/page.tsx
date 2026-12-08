'use client';

import { use } from 'react';
import Link from 'next/link';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useRentalTimeline } from '@/hooks/useActivityLogs';
import {
  cn,
  formatCurrency,
  formatDate,
  formatDateTime,
  humanizeAction,
  summarizeMetadata,
} from '@/lib/utils';

function TimelineContent({ id }: { id: string }) {
  const { data, isLoading, isError } = useRentalTimeline(id);

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError || !data) {
    return <p className="text-destructive">Could not load this rental timeline.</p>;
  }

  const { rental, events, tenantRecent } = data;
  const failedCount = events.filter((e) => e.status === 'FAILED').length;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/admin/rentals" className="text-sm text-muted-foreground hover:underline">
          Back to rentals
        </Link>
        <h1 className="mt-2 font-display text-3xl">Rental timeline</h1>
        <p className="text-sm text-muted-foreground">
          {events.length} events{failedCount > 0 ? `, ${failedCount} failed` : ''}
        </p>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-6 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Property</p>
            <p className="mt-1 font-medium">{rental.property.title}</p>
            <p className="text-sm text-muted-foreground">{rental.property.location}</p>
            <p className="text-sm text-muted-foreground">{formatCurrency(rental.property.price)} per month</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tenant</p>
            <p className="mt-1 font-medium">{rental.tenant.name}</p>
            <p className="text-sm text-muted-foreground">{rental.tenant.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Landlord</p>
            <p className="mt-1 font-medium">{rental.property.landlord.name}</p>
            <p className="text-sm text-muted-foreground">{rental.property.landlord.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</p>
            <div className="mt-1">
              <StatusBadge status={rental.status} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatDate(rental.startDate)} to {formatDate(rental.endDate)}
            </p>
            {rental.payment ? (
              <p className="text-sm text-muted-foreground">
                Paid {formatCurrency(rental.payment.amount)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">No payment recorded</p>
            )}
          </div>
          {rental.payment && (
            <div className="sm:col-span-2 lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Stripe transaction ID
              </p>
              <p className="mt-1 break-all font-mono text-sm">{rental.payment.transactionId}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What happened, in order</CardTitle>
        </CardHeader>
        <CardContent>
          {events.length === 0 && (
            <p className="text-muted-foreground">
              No events recorded for this rental. It may have been created before activity logging was added.
            </p>
          )}
          {events.length > 0 && (
            <ol className="relative ml-2 space-y-6 border-l border-border pl-6">
              {events.map((e) => (
                <li key={e.id} className="relative">
                  <span
                    className={cn(
                      'absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-background',
                      e.status === 'FAILED' ? 'bg-destructive' : 'bg-green-600'
                    )}
                  />
                  <p className="text-sm font-medium">
                    {humanizeAction(e.action)}
                    {e.status === 'FAILED' && <span className="ml-2 text-destructive">failed</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(e.createdAt)} · {e.user ? `${e.user.name} (${e.user.role})` : 'Unknown user'}
                    {e.ip ? ` · ${e.ip}` : ''}
                  </p>
                  {e.metadata && (
                    <p className="mt-1 break-all text-xs text-muted-foreground">{summarizeMetadata(e.metadata)}</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tenant&apos;s latest activity</CardTitle>
        </CardHeader>
        <CardContent>
          {tenantRecent.length === 0 && <p className="text-muted-foreground">No recent activity.</p>}
          <div className="divide-y divide-border">
            {tenantRecent.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span>
                  {humanizeAction(e.action)}
                  {e.status === 'FAILED' && <span className="ml-2 text-destructive">failed</span>}
                </span>
                <span className="whitespace-nowrap text-xs text-muted-foreground">
                  {formatDateTime(e.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminRentalTimelinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <TimelineContent id={id} />
      </DashboardShell>
    </RoleGuard>
  );
}
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Pagination } from '@/components/shared/Pagination';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LogFilters, useActivityLogs } from '@/hooks/useActivityLogs';
import { cn, formatDateTime, humanizeAction, summarizeMetadata } from '@/lib/utils';

const ACTIONS = [
  'AUTH_REGISTER',
  'AUTH_LOGIN',
  'AUTH_LOGIN_FAILED',
  'PROFILE_UPDATE',
  'PROPERTY_CREATE',
  'PROPERTY_UPDATE',
  'PROPERTY_DELETE',
  'RENTAL_REQUEST_CREATE',
  'RENTAL_REQUEST_APPROVED',
  'RENTAL_REQUEST_REJECTED',
  'PAYMENT_INTENT_CREATE',
  'PAYMENT_SUCCESS',
  'PAYMENT_FAILED',
  'PAYMENT_CONFIRM_FAILED',
  'PAYMENT_CONFIRM_ERROR',
  'INVOICE_VIEW',
  'REVIEW_CREATE',
  'ADMIN_USER_BAN',
  'ADMIN_USER_UNBAN',
  'ADMIN_CATEGORY_CREATE',
  'ADMIN_CATEGORY_UPDATE',
  'ADMIN_CATEGORY_DELETE',
  'ADMIN_CREATE',
  'ADMIN_PERMISSIONS_UPDATE',
  'ADMIN_ACTIVATE',
  'ADMIN_DEACTIVATE',
];

const selectClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

function LogsContent() {
  const [draft, setDraft] = useState<LogFilters>({});
  const [filters, setFilters] = useState<LogFilters>({});
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching } = useActivityLogs({ ...filters, page, limit: 20 });
  const logs = data?.data ?? [];
  const totalPages = data?.meta.totalPages ?? 1;

  const apply = () => {
    setFilters(draft);
    setPage(1);
  };
  const reset = () => {
    setDraft({});
    setFilters({});
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Activity Logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Who did what and when. Search by user, then open a rental timeline to see its full story.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-md border border-border bg-card p-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="q">User name or email</Label>
          <Input
            id="q"
            placeholder="e.g. karim@example.com"
            value={draft.q ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value || undefined }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="action">Action</Label>
          <select
            id="action"
            className={selectClass}
            value={draft.action ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, action: e.target.value || undefined }))}
          >
            <option value="">All actions</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {humanizeAction(a)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Result</Label>
          <select
            id="status"
            className={selectClass}
            value={draft.status ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value || undefined }))}
          >
            <option value="">Success and failed</option>
            <option value="FAILED">Failed only</option>
            <option value="SUCCESS">Success only</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rental">Rental request ID</Label>
          <Input
            id="rental"
            placeholder="Paste a rental request ID"
            value={draft.rentalRequestId ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, rentalRequestId: e.target.value.trim() || undefined }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="from">From date</Label>
          <input
            id="from"
            type="date"
            className={selectClass}
            value={draft.from ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value || undefined }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="to">To date</Label>
          <input
            id="to"
            type="date"
            className={selectClass}
            value={draft.to ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value || undefined }))}
          />
        </div>
        <div className="flex gap-2 sm:col-span-3">
          <Button variant="accent" onClick={apply}>
            Apply filters
          </Button>
          <Button variant="outline" onClick={reset}>
            Reset
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Events {data ? `(${data.meta.total})` : ''} {isFetching && !isLoading ? '...' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-64 w-full" />}
          {!isLoading && logs.length === 0 && (
            <p className="py-8 text-center text-muted-foreground">No activity found for these filters.</p>
          )}
          {!isLoading && logs.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Time</th>
                      <th className="py-2 pr-4 font-medium">User</th>
                      <th className="py-2 pr-4 font-medium">Action</th>
                      <th className="py-2 pr-4 font-medium">Result</th>
                      <th className="py-2 pr-4 font-medium">Details</th>
                      <th className="py-2 font-medium">More</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {logs.map((log) => {
                      const details = summarizeMetadata(log.metadata);
                      return (
                        <tr key={log.id} className="align-top">
                          <td className="whitespace-nowrap py-3 pr-4">{formatDateTime(log.createdAt)}</td>
                          <td className="py-3 pr-4">
                            {log.user ? (
                              <>
                                <p className="font-medium">{log.user.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {log.user.email} · {log.user.role}
                                </p>
                              </>
                            ) : (
                              <span className="text-muted-foreground">Not signed in</span>
                            )}
                          </td>
                          <td className="py-3 pr-4">{humanizeAction(log.action)}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={cn(
                                'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                                log.status === 'FAILED'
                                  ? 'bg-destructive/10 text-destructive'
                                  : 'bg-green-100 text-green-700'
                              )}
                            >
                              {log.status === 'FAILED' ? 'Failed' : 'Success'}
                            </span>
                          </td>
                          <td className="max-w-xs py-3 pr-4 text-xs text-muted-foreground">
                            <p className="truncate" title={details}>
                              {details || '-'}
                            </p>
                          </td>
                          <td className="whitespace-nowrap py-3 text-xs">
                            {log.rentalRequestId && (
                              <Link
                                href={`/dashboard/admin/rentals/${log.rentalRequestId}`}
                                className="block text-accent hover:underline"
                              >
                                Timeline
                              </Link>
                            )}
                            {log.ip && <span className="text-muted-foreground">{log.ip}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminLogsPage() {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <LogsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
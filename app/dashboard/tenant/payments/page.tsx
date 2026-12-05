'use client';

import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyPayments } from '@/hooks/usePayments';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';

function PaymentsContent() {
  const { data: payments, isLoading } = useMyPayments();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Payment History</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <Skeleton className="h-32 w-full" />}
          {!isLoading && payments?.length === 0 && (
            <p className="text-muted-foreground">No payments yet.</p>
          )}
          {!isLoading && payments && payments.length > 0 && (
            <div className="divide-y divide-border">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3">
                  <span className="text-sm text-muted-foreground">{formatDate(p.createdAt ?? '')}</span>
                  <span className="font-medium">{formatCurrency(p.amount)}</span>
                                    <Link href={`/invoice/${p.id}`} className="text-sm text-accent hover:underline">
                    Invoice
                  </Link>
                  <span className="text-sm text-muted-foreground">{p.status}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function TenantPaymentsPage() {
  return (
    <RoleGuard role="TENANT">
      <DashboardShell role="TENANT">
        <PaymentsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
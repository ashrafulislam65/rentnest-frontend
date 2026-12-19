'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { VerificationBadge } from '@/components/shared/VerificationBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminListings, useReviewListing } from '@/hooks/useListings';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { AdminListing, VerificationStatus } from '@/types/listing';

const TABS: VerificationStatus[] = ['PENDING', 'VERIFIED', 'REJECTED'];

function ListingReviewCard({ listing }: { listing: AdminListing }) {
  const { mutate: review, isPending } = useReviewListing();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');
  const lease = listing.lease;
  const roomIncome = listing.rooms.reduce((s, r) => s + r.price * r.capacity, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>{listing.title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {listing.location} · by {listing.landlord.name} ({listing.landlord.email})
            </p>
          </div>
          <VerificationBadge status={listing.verificationStatus} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <p className="font-medium">Rooms</p>
          {listing.rooms.length === 0 ? (
            <p className="text-muted-foreground">Whole flat · {formatCurrency(listing.price)} / month</p>
          ) : (
            <ul className="text-muted-foreground">
              {listing.rooms.map((r) => (
                <li key={r.id}>
                  {r.name} · {r.capacity} seat(s) · {formatCurrency(r.price)}
                </li>
              ))}
            </ul>
          )}
        </div>

        {lease ? (
          <div className="space-y-1 rounded-md bg-secondary/50 p-3">
            <p className="font-medium">Lease details</p>
            <p>Real owner: {lease.ownerName} · {lease.ownerPhone}</p>
            <p>
              Lease: {formatDate(lease.leaseStart)} → {formatDate(lease.leaseEnd)} · Rent {formatCurrency(lease.leaseRent)} / month
            </p>
            {roomIncome > 0 && (
              <p className="text-muted-foreground">
                Room income {formatCurrency(roomIncome)} → leaseholder margin {formatCurrency(roomIncome - lease.leaseRent)} / month
              </p>
            )}
            <a
              href={lease.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-accent hover:underline"
            >
              Open lease paper <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {lease.reviewNote && <p className="text-muted-foreground">Note: {lease.reviewNote}</p>}
          </div>
        ) : (
          <p className="text-muted-foreground">Owner listing (no lease).</p>
        )}

        {listing.verificationStatus !== 'VERIFIED' || rejecting ? null : (
          <Button size="sm" variant="destructive" onClick={() => setRejecting(true)}>
            Revoke
          </Button>
        )}

        {rejecting ? (
          <div className="space-y-2">
            <textarea
              rows={2}
              placeholder="Reason (required) — the landlord will see this"
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="destructive"
                disabled={isPending || note.trim().length < 3}
                onClick={() =>
                  review(
                    { id: listing.id, decision: 'REJECTED', note: note.trim() },
                    { onSuccess: () => setRejecting(false) }
                  )
                }
              >
                Confirm reject
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setRejecting(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          listing.verificationStatus !== 'VERIFIED' && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="accent"
                disabled={isPending}
                onClick={() => review({ id: listing.id, decision: 'VERIFIED' })}
              >
                Verify
              </Button>
              {listing.verificationStatus === 'PENDING' && (
                <Button size="sm" variant="outline" onClick={() => setRejecting(true)}>
                  Reject
                </Button>
              )}
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
}

function AdminListingsContent() {
  const [status, setStatus] = useState<VerificationStatus>('PENDING');
  const { data: listings, isLoading } = useAdminListings(status);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Listing Review</h1>
      </div>
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setStatus(t)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium',
              status === t ? 'bg-accent text-accent-foreground' : 'bg-secondary hover:bg-secondary/70'
            )}
          >
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
      {isLoading && <Skeleton className="h-48 w-full" />}
      {!isLoading && listings?.length === 0 && (
        <p className="text-muted-foreground">Nothing here.</p>
      )}
      {listings?.map((l) => (
        <ListingReviewCard key={l.id} listing={l} />
      ))}
    </div>
  );
}

export default function AdminListingsPage() {
  return (
    <RoleGuard role="ADMIN">
      <DashboardShell role="ADMIN">
        <AdminListingsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
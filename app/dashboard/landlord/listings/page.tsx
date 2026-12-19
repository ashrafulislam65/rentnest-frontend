'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trash2, Plus } from 'lucide-react';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { VerificationBadge } from '@/components/shared/VerificationBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAddRoom,
  useDeleteRoom,
  useMyLease,
  useMyListings,
  useResubmitLease,
  useUpdateRoom,
} from '@/hooks/useListings';
import { formatCurrency } from '@/lib/utils';
import type { ListingProperty, Room } from '@/types/listing';

function RoomRow({ room }: { room: Room }) {
  const { mutate: updateRoom, isPending } = useUpdateRoom();
  const { mutate: deleteRoom, isPending: deleting } = useDeleteRoom();
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(String(room.price));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <div>
        <p className="font-medium">{room.name}</p>
        <p className="text-muted-foreground">
          {room.capacity} seat{room.capacity > 1 ? 's' : ''}
          {room.hasAttachedBath ? ' · Attached bath' : ''}
          {room.hasBalcony ? ' · Balcony' : ''}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {editing ? (
          <>
            <Input className="h-8 w-28" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Button
              size="sm"
              variant="accent"
              disabled={isPending || !(Number(price) > 0)}
              onClick={() =>
                updateRoom({ roomId: room.id, price: Number(price) }, { onSuccess: () => setEditing(false) })
              }
            >
              Save
            </Button>
          </>
        ) : (
          <>
            <span className="font-semibold">{formatCurrency(room.price)}</span>
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Edit price
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => updateRoom({ roomId: room.id, isAvailable: !room.isAvailable })}
        >
          {room.isAvailable ? 'Pause' : 'Resume'}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          disabled={deleting}
          onClick={() => confirm(`Delete ${room.name}?`) && deleteRoom(room.id)}
          aria-label="Delete room"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function AddRoomForm({ propertyId }: { propertyId: string }) {
  const { mutate: addRoom, isPending } = useAddRoom(propertyId);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState('1');
  const [bath, setBath] = useState(false);
  const [balcony, setBalcony] = useState(false);

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Add room
      </Button>
    );
  }

  const valid = name.trim().length > 0 && Number(price) > 0 && Number(capacity) >= 1;

  return (
    <div className="space-y-3 rounded-md border border-dashed border-border p-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Room name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Price / month</Label>
          <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Seats</Label>
          <Input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex gap-5">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={bath} onChange={(e) => setBath(e.target.checked)} /> Attached bath
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={balcony} onChange={(e) => setBalcony(e.target.checked)} /> Balcony
          </label>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            variant="accent"
            disabled={!valid || isPending}
            onClick={() =>
              addRoom(
                {
                  name: name.trim(),
                  price: Number(price),
                  capacity: Number(capacity),
                  hasAttachedBath: bath,
                  hasBalcony: balcony,
                },
                {
                  onSuccess: () => {
                    setName('');
                    setPrice('');
                    setCapacity('1');
                    setBath(false);
                    setBalcony(false);
                    setOpen(false);
                  },
                }
              )
            }
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

function LeasePanel({ property }: { property: ListingProperty }) {
  const { data } = useMyLease(property.id);
  const { mutate: resubmit, isPending } = useResubmitLease(property.id);
  const lease = data?.lease;
  const [form, setForm] = useState<Record<string, string> | null>(null);

  if (!lease) return null;

  const rejected = property.verificationStatus === 'REJECTED';
  const values = form ?? {
    ownerName: lease.ownerName,
    ownerPhone: lease.ownerPhone,
    leaseRent: String(lease.leaseRent),
    leaseStart: lease.leaseStart.slice(0, 10),
    leaseEnd: lease.leaseEnd.slice(0, 10),
    documentUrl: lease.documentUrl,
  };
  const set = (k: string, v: string) => setForm({ ...values, [k]: v });

  const roomTotal = (property.rooms ?? []).reduce((s, r) => s + r.price * r.capacity, 0);
  const profit = roomTotal - lease.leaseRent;

  return (
    <div className="space-y-3 rounded-md bg-secondary/50 p-3 text-sm">
      <p className="font-medium">Lease (private)</p>
      {roomTotal > 0 && (
        <p className="text-muted-foreground">
          Room income {formatCurrency(roomTotal)} − lease rent {formatCurrency(lease.leaseRent)} ={' '}
          <span className={profit >= 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-destructive'}>
            {formatCurrency(profit)} / month
          </span>
        </p>
      )}
      {rejected && lease.reviewNote && (
        <p className="rounded-md bg-red-50 p-2 text-red-800">Admin note: {lease.reviewNote}</p>
      )}
      {rejected ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ['ownerName', 'Real owner name', 'text'],
              ['ownerPhone', 'Real owner phone', 'text'],
              ['leaseRent', 'Rent you pay / month', 'number'],
              ['documentUrl', 'Lease paper link', 'text'],
              ['leaseStart', 'Lease start', 'date'],
              ['leaseEnd', 'Lease end', 'date'],
            ] as const).map(([k, label, type]) => (
              <div key={k} className="space-y-1.5">
                <Label>{label}</Label>
                <Input type={type} value={values[k]} onChange={(e) => set(k, e.target.value)} />
              </div>
            ))}
          </div>
          <Button
            size="sm"
            variant="accent"
            disabled={isPending}
            onClick={() =>
              resubmit({
                ownerName: values.ownerName,
                ownerPhone: values.ownerPhone,
                leaseRent: Number(values.leaseRent),
                leaseStart: values.leaseStart,
                leaseEnd: values.leaseEnd,
                documentUrl: values.documentUrl,
              })
            }
          >
            {isPending ? 'Sending...' : 'Send for review again'}
          </Button>
        </div>
      ) : (
        <p className="text-muted-foreground">
          Owner: {lease.ownerName} · Rent {formatCurrency(lease.leaseRent)} / month
        </p>
      )}
    </div>
  );
}

function ListingCard({ property }: { property: ListingProperty }) {
  const isLease = property.holderType === 'LEASEHOLDER';
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>{property.title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {property.location}
              {property.university ? ` · Near ${property.university}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="gray">{isLease ? 'Leaseholder' : 'Owner'}</Badge>
            <VerificationBadge status={property.verificationStatus} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLease && property.verificationStatus === 'PENDING' && (
          <p className="rounded-md bg-amber-50 p-2 text-sm text-amber-800">
            Waiting for admin to verify your lease paper. Not visible to tenants yet.
          </p>
        )}
        {(property.rooms ?? []).length > 0 ? (
          <div className="space-y-2">
            {property.rooms!.map((r) => (
              <RoomRow key={r.id} room={r} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Whole flat · {formatCurrency(property.price)} / month</p>
        )}
        {(property.rooms ?? []).length > 0 && <AddRoomForm propertyId={property.id} />}
        {isLease && <LeasePanel property={property} />}
        <div className="flex gap-2 pt-1">
          <Link href={`/dashboard/landlord/properties/${property.id}/edit`}>
            <Button size="sm" variant="outline">
              Edit details
            </Button>
          </Link>
          <Link href={`/properties/${property.id}`}>
            <Button size="sm" variant="ghost">
              View public page
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function MyListingsContent() {
  const { data: listings, isLoading } = useMyListings();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
          <h1 className="font-display text-3xl">My Listings</h1>
        </div>
        <Link href="/dashboard/landlord/properties/new">
          <Button variant="accent">+ New Listing</Button>
        </Link>
      </div>
      {isLoading && <Skeleton className="h-48 w-full" />}
      {!isLoading && listings?.length === 0 && (
        <p className="text-muted-foreground">You have no listings yet.</p>
      )}
      {listings?.map((p) => (
        <ListingCard key={p.id} property={p} />
      ))}
    </div>
  );
}

export default function MyListingsPage() {
  return (
    <RoleGuard role="LANDLORD">
      <DashboardShell role="LANDLORD">
        <MyListingsContent />
      </DashboardShell>
    </RoleGuard>
  );
}
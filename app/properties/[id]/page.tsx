'use client';

import { use, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Check, Star, GraduationCap, Utensils, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';
import { usePropertyReviews } from '@/hooks/useReviews';
import { useAvailability, useListing, useRequestRoom } from '@/hooks/useListings';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, PLACEHOLDER_IMAGE, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const today = () => new Date().toISOString().slice(0, 10);

export default function PropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: property, isLoading } = useListing(id);
  const { data: reviews } = usePropertyReviews(id);
  const { user } = useAuthStore();
  const router = useRouter();
  const { mutate: requestRental, isPending } = useRequestRoom();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [roomId, setRoomId] = useState<string | null>(null);

  const datesOk = !!startDate && !!endDate && endDate > startDate;
  const { data: availability } = useAvailability(id, datesOk ? startDate : undefined, datesOk ? endDate : undefined);
  const hasRooms = availability?.hasRooms ?? (property?.rooms?.length ?? 0) > 0;

  const handleRequest = () => {
    if (!user) {
      router.push(`/login?redirect=/properties/${id}`);
      return;
    }
    if (user.role !== 'TENANT') return;
    if (!startDate || !endDate) return toast.error('Please select both move-in and move-out dates');
    if (startDate < today()) return toast.error('Move-in date cannot be in the past');
    if (endDate <= startDate) return toast.error('Move-out date must be after move-in date');
    if (hasRooms && !roomId) return toast.error('Please choose a room');
    requestRental({ propertyId: id, roomId: hasRooms ? roomId! : undefined, startDate, endDate });
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-3xl">Property not found</h1>
        <p className="text-muted-foreground">This listing may have been removed or the link is incorrect.</p>
        <Link href="/properties">
          <Button variant="accent">Browse other properties</Button>
        </Link>
      </div>
    );
  }

  const hasImages = property.images && property.images.length > 0;
  const images = hasImages ? property.images : [PLACEHOLDER_IMAGE];
  const rooms = availability?.rooms ?? (property.rooms ?? []).map((r) => ({ ...r, left: r.capacity }));
  const openRooms = (property.rooms ?? []).filter((r) => r.isAvailable);
  const fromPrice = openRooms.length ? Math.min(...openRooms.map((r) => r.price)) : property.price;
  const wholeBlocked = availability ? !availability.wholeFlatAvailable : false;
  const canBook = !!user && user.role === 'TENANT' && property.isAvailable;

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      {images.length === 1 ? (
        <div className="relative h-96 w-full overflow-hidden rounded-md bg-muted">
          <Image src={images[0]} alt={property.title} fill className="object-cover" unoptimized={!hasImages} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {images.map((img, i) => (
            <div key={i} className="relative h-44 overflow-hidden rounded-md bg-muted">
              <Image src={img} alt={property.title} fill className="object-cover" unoptimized={!hasImages} />
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            {property.category?.name ?? 'Property'}
          </p>
          <h1 className="font-display text-4xl">{property.title}</h1>
          <p className="mt-2 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {property.location}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {property.university && (
              <span className="flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1">
                <GraduationCap className="h-4 w-4" />
                Near {property.university}
                {property.distanceKm != null ? ` · ${property.distanceKm} km` : ''}
              </span>
            )}
            {property.genderPref && property.genderPref !== 'ANY' && (
              <span className="rounded-md bg-secondary px-2.5 py-1">
                {property.genderPref === 'MALE' ? 'Male only' : 'Female only'}
              </span>
            )}
            {property.mealIncluded && (
              <span className="flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1">
                <Utensils className="h-4 w-4" /> Meal included
              </span>
            )}
            {property.holderType === 'LEASEHOLDER' && property.verificationStatus === 'VERIFIED' && (
              <span className="flex items-center gap-1.5 rounded-md bg-emerald-100 px-2.5 py-1 text-emerald-800">
                <ShieldCheck className="h-4 w-4" /> Verified by RentNest
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl">
            {hasRooms && <span className="mr-1 text-base font-normal text-muted-foreground">from</span>}
            {formatCurrency(fromPrice)}
          </p>
          <p className="text-sm text-muted-foreground">per month</p>
        </div>
      </div>

      <p className="mt-8 max-w-3xl leading-relaxed text-foreground/90">{property.description}</p>

      {property.amenities && property.amenities.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-xl">Amenities</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {property.amenities.map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-sm"
              >
                <Check className="h-3.5 w-3.5 text-accent" />
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {reviews && reviews.length > 0 && (
        <div className="mt-8 border-t border-border pt-8">
          <h2 className="font-display text-xl">Reviews</h2>
          <div className="mt-4 space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-md border border-border p-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < review.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`}
                    />
                  ))}
                </div>
                {review.comment && <p className="mt-2 text-sm text-foreground/80">{review.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 space-y-5">
        {canBook && (
          <div className="grid max-w-md grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Move-in date</label>
              <input
                type="date"
                min={today()}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Move-out date</label>
              <input
                type="date"
                min={startDate || today()}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>
        )}

        {hasRooms && (
          <div>
            <h2 className="font-display text-xl">Choose a room</h2>
            {!datesOk && canBook && (
              <p className="mt-1 text-sm text-muted-foreground">Pick dates to see how many seats are left.</p>
            )}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {rooms.map((r) => {
                const full = !r.isAvailable || r.left <= 0;
                const selected = roomId === r.id;
                return (
                  <button
                    type="button"
                    key={r.id}
                    disabled={full || !canBook}
                    onClick={() => setRoomId(r.id)}
                    className={cn(
                      'rounded-md border p-4 text-left transition-colors',
                      selected ? 'border-accent bg-accent/10' : 'border-border',
                      full && 'opacity-50',
                      canBook && !full && 'hover:border-accent'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{r.name}</p>
                      <p className="font-semibold">{formatCurrency(r.price)}</p>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {r.capacity} seat{r.capacity > 1 ? 's' : ''}
                      {r.hasAttachedBath ? ' · Attached bath' : ''}
                      {r.hasBalcony ? ' · Balcony' : ''}
                    </p>
                    <p className={cn('mt-1 text-sm font-medium', full ? 'text-destructive' : 'text-emerald-700')}>
                      {!r.isAvailable ? 'Not available' : full ? 'Full for these dates' : `${r.left} seat${r.left > 1 ? 's' : ''} left`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {canBook && !hasRooms && wholeBlocked && (
          <p className="text-sm font-medium text-destructive">Already booked for these dates.</p>
        )}

        <Button
          variant="accent"
          size="lg"
          onClick={handleRequest}
          disabled={isPending || !property.isAvailable || (!!user && user.role !== 'TENANT') || (!hasRooms && wholeBlocked)}
        >
          {isPending
            ? 'Submitting request...'
            : !property.isAvailable
            ? 'Not Available'
            : hasRooms
            ? 'Request this room'
            : 'Request to Rent'}
        </Button>
        {user && user.role !== 'TENANT' && (
          <p className="text-sm text-muted-foreground">Only tenant accounts can request rentals.</p>
        )}
      </div>
    </div>
  );
}
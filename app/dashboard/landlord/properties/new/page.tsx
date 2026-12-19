'use client';

import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCategories } from '@/hooks/useProperties';
import { useCreateListing } from '@/hooks/useListings';
import {
  createListingSchema,
  toList,
  type ListingFormInput,
  type ListingFormOutput,
} from '@/lib/listing-validations';
import type { NewListingPayload } from '@/types/listing';

const selectCls = 'flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm';
const Err = ({ m }: { m?: string }) => (m ? <p className="text-sm text-destructive">{m}</p> : null);

function NewPropertyContent() {
  const router = useRouter();
  const { data: categories } = useCategories();
  const { mutate: createListing, isPending } = useCreateListing();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormInput, unknown, ListingFormOutput>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      genderPref: 'ANY',
      mealIncluded: false,
      holderType: 'OWNER',
      mode: 'ROOMS',
      rooms: [{ name: 'Room 1', price: 0, capacity: 1, hasAttachedBath: false, hasBalcony: false }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'rooms' });
  const holderType = useWatch({ control, name: 'holderType' });
  const mode = useWatch({ control, name: 'mode' });

  const onSubmit = (v: ListingFormOutput) => {
    const payload: NewListingPayload = {
      title: v.title,
      description: v.description,
      location: v.location,
      categoryId: v.categoryId,
      images: toList(v.images),
      amenities: toList(v.amenities),
      university: v.university?.trim() || undefined,
      distanceKm: v.distanceKm ? Number(v.distanceKm) : undefined,
      genderPref: v.genderPref,
      mealIncluded: v.mealIncluded,
      holderType: v.holderType,
      ...(v.mode === 'WHOLE' ? { price: Number(v.price) } : { rooms: v.rooms }),
      ...(v.holderType === 'LEASEHOLDER'
        ? {
            lease: {
              ownerName: v.ownerName!.trim(),
              ownerPhone: v.ownerPhone!.trim(),
              leaseRent: Number(v.leaseRent),
              leaseStart: v.leaseStart!,
              leaseEnd: v.leaseEnd!,
              documentUrl: v.documentUrl!.trim(),
            },
          }
        : {}),
    };
    createListing(payload, { onSuccess: () => router.push('/dashboard/landlord/listings') });
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">List a Flat, Room or Seat</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Who is listing?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm">
                <input type="radio" value="OWNER" {...register('holderType')} className="mt-1" />
                <span>
                  <span className="block font-medium">I am the owner</span>
                  <span className="text-muted-foreground">Goes live immediately.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border p-3 text-sm">
                <input type="radio" value="LEASEHOLDER" {...register('holderType')} className="mt-1" />
                <span>
                  <span className="block font-medium">I rent the flat (leaseholder)</span>
                  <span className="text-muted-foreground">I sublet rooms. Lease paper review needed.</span>
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="4-room flat near AIUB" {...register('title')} />
              <Err m={errors.title?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={4}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...register('description')}
              />
              <Err m={errors.description?.message} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="Kuratoli, Dhaka" {...register('location')} />
                <Err m={errors.location?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="categoryId">Category</Label>
                <select id="categoryId" className={selectCls} {...register('categoryId')}>
                  <option value="">Select a category</option>
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <Err m={errors.categoryId?.message} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="university">Nearby university</Label>
                <Input id="university" placeholder="AIUB" {...register('university')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="distanceKm">Distance (km)</Label>
                <Input id="distanceKm" type="number" step="0.1" {...register('distanceKm')} />
                <Err m={errors.distanceKm?.message} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="genderPref">Who can stay</Label>
                <select id="genderPref" className={selectCls} {...register('genderPref')}>
                  <option value="ANY">Anyone</option>
                  <option value="MALE">Male only</option>
                  <option value="FEMALE">Female only</option>
                </select>
              </div>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" {...register('mealIncluded')} />
                Meal included
              </label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="images">Image URLs (comma separated)</Label>
              <Input id="images" placeholder="https://..., https://..." {...register('images')} />
              <Err m={errors.images?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amenities">Amenities (comma separated)</Label>
              <Input id="amenities" placeholder="WiFi, Gas, Lift" {...register('amenities')} />
              <Err m={errors.amenities?.message} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" value="ROOMS" {...register('mode')} /> Rent room by room
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" value="WHOLE" {...register('mode')} /> Rent whole flat
              </label>
            </div>

            {mode === 'WHOLE' ? (
              <div className="space-y-1.5">
                <Label htmlFor="price">Price / month</Label>
                <Input id="price" type="number" {...register('price')} />
                <Err m={errors.price?.message} />
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((f, i) => (
                  <div key={f.id} className="space-y-3 rounded-md border border-border p-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label>Room name</Label>
                        <Input {...register(`rooms.${i}.name`)} />
                        <Err m={errors.rooms?.[i]?.name?.message} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Price / month</Label>
                        <Input type="number" {...register(`rooms.${i}.price`)} />
                        <Err m={errors.rooms?.[i]?.price?.message} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Seats</Label>
                        <Input type="number" {...register(`rooms.${i}.capacity`)} />
                        <Err m={errors.rooms?.[i]?.capacity?.message} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div className="flex gap-5">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" {...register(`rooms.${i}.hasAttachedBath`)} /> Attached bath
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" {...register(`rooms.${i}.hasBalcony`)} /> Balcony
                        </label>
                      </div>
                      {fields.length > 1 && (
                        <Button type="button" size="sm" variant="ghost" onClick={() => remove(i)}>
                          <Trash2 className="h-4 w-4" /> Remove
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                <Err m={errors.rooms?.message ?? (errors.rooms as { root?: { message?: string } } | undefined)?.root?.message} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      name: `Room ${fields.length + 1}`,
                      price: 0,
                      capacity: 1,
                      hasAttachedBath: false,
                      hasBalcony: false,
                    })
                  }
                >
                  <Plus className="h-4 w-4" /> Add room
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {holderType === 'LEASEHOLDER' && (
          <Card>
            <CardHeader>
              <CardTitle>Lease details (private)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Only you and RentNest admins can see this. Tenants never see it. Your listing goes live after admin verification.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ownerName">Real owner name</Label>
                  <Input id="ownerName" {...register('ownerName')} />
                  <Err m={errors.ownerName?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ownerPhone">Real owner phone</Label>
                  <Input id="ownerPhone" {...register('ownerPhone')} />
                  <Err m={errors.ownerPhone?.message} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="leaseRent">Rent you pay / month</Label>
                  <Input id="leaseRent" type="number" {...register('leaseRent')} />
                  <Err m={errors.leaseRent?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="leaseStart">Lease start</Label>
                  <Input id="leaseStart" type="date" {...register('leaseStart')} />
                  <Err m={errors.leaseStart?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="leaseEnd">Lease end</Label>
                  <Input id="leaseEnd" type="date" {...register('leaseEnd')} />
                  <Err m={errors.leaseEnd?.message} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="documentUrl">Lease paper link</Label>
                <Input id="documentUrl" placeholder="https://drive.google.com/..." {...register('documentUrl')} />
                <Err m={errors.documentUrl?.message} />
              </div>
            </CardContent>
          </Card>
        )}

        <Button type="submit" variant="accent" className="w-full" disabled={isPending}>
          {isPending ? 'Creating...' : holderType === 'LEASEHOLDER' ? 'Submit for review' : 'Create listing'}
        </Button>
      </form>
    </div>
  );
}

export default function NewPropertyPage() {
  return (
    <RoleGuard role="LANDLORD">
      <DashboardShell role="LANDLORD">
        <NewPropertyContent />
      </DashboardShell>
    </RoleGuard>
  );
}
'use client';

import { use } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCategories } from '@/hooks/useProperties';
import { useMyListings, useUpdateListing } from '@/hooks/useListings';
import { toList } from '@/lib/listing-validations';

const editSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.string().optional(),
  location: z.string().min(2, 'Location is required'),
  categoryId: z.string().min(1, 'Select a category'),
  images: z.string().min(1, 'Add at least one image URL'),
  amenities: z.string().min(1, 'List at least one amenity (comma separated)'),
  university: z.string().optional(),
  distanceKm: z.string().optional(),
  genderPref: z.enum(['ANY', 'MALE', 'FEMALE']),
  mealIncluded: z.boolean(),
});
type EditValues = z.infer<typeof editSchema>;

const selectCls = 'flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm';
const Err = ({ m }: { m?: string }) => (m ? <p className="text-sm text-destructive">{m}</p> : null);

function EditPropertyContent({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const { data: listings, isLoading } = useMyListings();
  const property = listings?.find((p) => p.id === propertyId);
  const { data: categories } = useCategories();
  const { mutate: update, isPending } = useUpdateListing(propertyId);
  const hasRooms = (property?.rooms?.length ?? 0) > 0;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    values: property
      ? {
          title: property.title,
          description: property.description,
          price: String(property.price),
          location: property.location,
          categoryId: property.categoryId,
          images: property.images?.join(', ') ?? '',
          amenities: property.amenities?.join(', ') ?? '',
          university: property.university ?? '',
          distanceKm: property.distanceKm != null ? String(property.distanceKm) : '',
          genderPref: property.genderPref ?? 'ANY',
          mealIncluded: property.mealIncluded ?? false,
        }
      : undefined,
  });

  const onSubmit = (v: EditValues) => {
    update(
      {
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
        ...(!hasRooms && v.price ? { price: Number(v.price) } : {}),
      },
      { onSuccess: () => router.push('/dashboard/landlord/listings') }
    );
  };

  if (isLoading) return <Skeleton className="h-96 w-full max-w-xl" />;
  if (!property) return <p className="text-muted-foreground">Property not found.</p>;

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Edit Property</h1>
        {hasRooms && (
          <p className="mt-1 text-sm text-muted-foreground">
            Room prices are edited from My Listings.
          </p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Property Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register('title')} />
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
            <div className="grid grid-cols-2 gap-4">
              {!hasRooms && (
                <div className="space-y-1.5">
                  <Label htmlFor="price">Price / month</Label>
                  <Input id="price" type="number" {...register('price')} />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" {...register('location')} />
                <Err m={errors.location?.message} />
              </div>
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="university">Nearby university</Label>
                <Input id="university" {...register('university')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="distanceKm">Distance (km)</Label>
                <Input id="distanceKm" type="number" step="0.1" {...register('distanceKm')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="genderPref">Who can stay</Label>
                <select id="genderPref" className={selectCls} {...register('genderPref')}>
                  <option value="ANY">Anyone</option>
                  <option value="MALE">Male only</option>
                  <option value="FEMALE">Female only</option>
                </select>
              </div>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" {...register('mealIncluded')} /> Meal included
              </label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="images">Image URLs (comma separated)</Label>
              <Input id="images" {...register('images')} />
              <Err m={errors.images?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amenities">Amenities (comma separated)</Label>
              <Input id="amenities" {...register('amenities')} />
              <Err m={errors.amenities?.message} />
            </div>
            <Button type="submit" variant="accent" className="w-full" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RoleGuard role="LANDLORD">
      <DashboardShell role="LANDLORD">
        <EditPropertyContent propertyId={id} />
      </DashboardShell>
    </RoleGuard>
  );
}
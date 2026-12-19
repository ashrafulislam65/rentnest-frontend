import { z } from 'zod';

export const roomSchema = z.object({
  name: z.string().min(1, 'Room name required'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  capacity: z.coerce.number().int().min(1, 'At least 1 seat'),
  hasAttachedBath: z.boolean(),
  hasBalcony: z.boolean(),
});

export const createListingSchema = z
  .object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    location: z.string().min(2, 'Location is required'),
    categoryId: z.string().min(1, 'Select a category'),
    images: z.string().min(1, 'Add at least one image URL'),
    amenities: z.string().min(1, 'List at least one amenity (comma separated)'),
    university: z.string().optional(),
    distanceKm: z.string().optional(),
    genderPref: z.enum(['ANY', 'MALE', 'FEMALE']),
    mealIncluded: z.boolean(),
    holderType: z.enum(['OWNER', 'LEASEHOLDER']),
    mode: z.enum(['ROOMS', 'WHOLE']),
    price: z.string().optional(),
    rooms: z.array(roomSchema),
    ownerName: z.string().optional(),
    ownerPhone: z.string().optional(),
    leaseRent: z.string().optional(),
    leaseStart: z.string().optional(),
    leaseEnd: z.string().optional(),
    documentUrl: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    const add = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });

    if (v.mode === 'WHOLE') {
      if (!v.price || !(Number(v.price) > 0)) add('price', 'Enter the monthly price');
    } else if (v.rooms.length === 0) {
      add('rooms', 'Add at least one room');
    }

    if (v.distanceKm && !(Number(v.distanceKm) >= 0)) add('distanceKm', 'Enter a valid distance');

    if (v.holderType === 'LEASEHOLDER') {
      if (!v.ownerName || v.ownerName.trim().length < 2) add('ownerName', 'Real owner name required');
      if (!v.ownerPhone || v.ownerPhone.trim().length < 6) add('ownerPhone', 'Real owner phone required');
      if (!v.leaseRent || !(Number(v.leaseRent) > 0)) add('leaseRent', 'Enter the rent you pay the owner');
      if (!v.leaseStart) add('leaseStart', 'Lease start required');
      if (!v.leaseEnd) add('leaseEnd', 'Lease end required');
      if (v.leaseStart && v.leaseEnd && new Date(v.leaseEnd) <= new Date(v.leaseStart)) {
        add('leaseEnd', 'Lease end must be after start');
      }
      if (!v.documentUrl || !/^https?:\/\//.test(v.documentUrl)) add('documentUrl', 'Paste a link to the lease paper (https://...)');
    }
  });

export type ListingFormInput = z.input<typeof createListingSchema>;
export type ListingFormOutput = z.output<typeof createListingSchema>;

export const toList = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
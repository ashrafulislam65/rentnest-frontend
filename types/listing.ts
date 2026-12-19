import type { Property, Rental } from './index';

export type HolderType = 'OWNER' | 'LEASEHOLDER';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type GenderPref = 'ANY' | 'MALE' | 'FEMALE';

export interface Room {
  id: string;
  propertyId: string;
  name: string;
  price: number;
  capacity: number;
  hasAttachedBath: boolean;
  hasBalcony: boolean;
  isAvailable: boolean;
}

// A normal Property plus the room / lease-holder fields. Every new field is optional,
// so a plain Property is still accepted wherever a ListingProperty is expected.
export interface ListingProperty extends Property {
  holderType?: HolderType;
  verificationStatus?: VerificationStatus;
  genderPref?: GenderPref;
  university?: string | null;
  distanceKm?: number | null;
  mealIncluded?: boolean;
  rooms?: Room[];
}

export interface RoomAvailability {
  id: string;
  name: string;
  price: number;
  capacity: number;
  hasAttachedBath: boolean;
  hasBalcony: boolean;
  isAvailable: boolean;
  left: number;
}

export interface Availability {
  hasRooms: boolean;
  wholeFlatAvailable: boolean;
  rooms: RoomAvailability[];
}

// Private lease details. Only the landlord who owns the listing and admins ever receive this.
export interface Lease {
  id: string;
  propertyId: string;
  ownerName: string;
  ownerPhone: string;
  leaseRent: number;
  leaseStart: string;
  leaseEnd: string;
  documentUrl: string;
  reviewNote: string | null;
  reviewedAt: string | null;
}

export interface MyLease {
  id: string;
  holderType: HolderType;
  verificationStatus: VerificationStatus;
  lease: Lease | null;
}

export interface AdminListing extends ListingProperty {
  rooms: Room[];
  lease: Lease | null;
  landlord: { id: string; name: string; email: string };
}

export type RentalWithRoom = Rental & {
  room?: { id: string; name: string; price: number } | null;
};

export interface ListingFilters {
  location?: string;
  university?: string;
  priceMin?: number;
  priceMax?: number;
  categoryId?: string;
  genderPref?: GenderPref;
}

export interface RoomInput {
  name: string;
  price: number;
  capacity: number;
  hasAttachedBath: boolean;
  hasBalcony: boolean;
}

export interface LeaseInput {
  ownerName: string;
  ownerPhone: string;
  leaseRent: number;
  leaseStart: string;
  leaseEnd: string;
  documentUrl: string;
}

export interface NewListingPayload {
  title: string;
  description: string;
  location: string;
  categoryId: string;
  images: string[];
  amenities: string[];
  price?: number;
  university?: string;
  distanceKm?: number;
  genderPref: GenderPref;
  mealIncluded: boolean;
  holderType: HolderType;
  rooms?: RoomInput[];
  lease?: LeaseInput;
}

export type UpdateListingPayload = Partial<
  Pick<
    NewListingPayload,
    | 'title'
    | 'description'
    | 'location'
    | 'categoryId'
    | 'images'
    | 'amenities'
    | 'price'
    | 'university'
    | 'distanceKm'
    | 'genderPref'
    | 'mealIncluded'
  >
>;
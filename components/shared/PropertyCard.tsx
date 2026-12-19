import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ArrowRight } from 'lucide-react';
import { formatCurrency, PLACEHOLDER_IMAGE } from '@/lib/utils';
import type { ListingProperty } from '@/types/listing';

export function PropertyCard({ property }: { property: ListingProperty }) {
  const hasImage = property.images && property.images.length > 0;
  const image = hasImage ? property.images[0] : PLACEHOLDER_IMAGE;
  const rooms = (property.rooms ?? []).filter((r) => r.isAvailable);
  const fromPrice = rooms.length > 0 ? Math.min(...rooms.map((r) => r.price)) : property.price;

  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <div className="relative h-56 w-full overflow-hidden rounded-md bg-muted">
        <Image
          src={image}
          alt={property.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={!hasImage}
        />

        {/* Category badge — top left */}
        {property.category?.name && (
          <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {property.category.name}
          </span>
        )}

        {/* Price badge — top right */}
        <span className="absolute right-3 top-3 rounded-md bg-white px-3 py-1 text-sm font-semibold shadow-md">
          {rooms.length > 0 && <span className="mr-1 font-normal text-muted-foreground">from</span>}
          {formatCurrency(fromPrice)}
          <span className="font-normal text-muted-foreground">/mo</span>
        </span>

        {/* Availability chip — bottom left */}
        <span
          className={`absolute bottom-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${property.isAvailable
              ? 'bg-green-500/90 text-white'
              : 'bg-gray-500/90 text-white'
            }`}
        >
          {property.isAvailable ? 'Available' : 'Booked'}
        </span>

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-sm font-semibold text-foreground shadow-lg">
            View Details <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="pt-3">
        <h3 className="line-clamp-1 font-display text-lg">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
          {property.location}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {property.university && (
            <span>
              Near {property.university}
              {property.distanceKm != null ? ` · ${property.distanceKm} km` : ''}
            </span>
          )}
          {rooms.length > 0 && <span>{rooms.length} room{rooms.length > 1 ? 's' : ''} available</span>}
          {property.genderPref && property.genderPref !== 'ANY' && (
            <span>{property.genderPref === 'MALE' ? 'Male only' : 'Female only'}</span>
          )}
          {property.holderType === 'LEASEHOLDER' && property.verificationStatus === 'VERIFIED' && (
            <span className="font-semibold text-emerald-700">Verified</span>
          )}
        </div>
      </div>
    </Link>
  );
}
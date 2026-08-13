'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  ShieldCheck,
  CreditCard,
  Building2,
  Home,
  Layers,
  Briefcase,
  Users,
  Sparkles,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PropertyCard } from '@/components/shared/PropertyCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useProperties } from '@/hooks/useProperties';

const STEPS = [
  { icon: Search, title: 'Browse & Filter', desc: 'Search verified listings by location, price, and category.' },
  { icon: ShieldCheck, title: 'Request & Get Approved', desc: 'Submit a request, landlords respond fast.' },
  { icon: CreditCard, title: 'Pay Securely', desc: 'Complete payment through Stripe, no cash hassle.' },
];

const STATS = [
  { value: '1,200+', label: 'Properties listed' },
  { value: '450+', label: 'Trusted landlords' },
  { value: '30+', label: 'Cities covered' },
  { value: '10K+', label: 'Happy tenants' },
];

const CATEGORIES = [
  { icon: Building2, label: 'Apartment' },
  { icon: Home, label: 'House' },
  { icon: Layers, label: 'Studio' },
  { icon: Briefcase, label: 'Office' },
  { icon: Users, label: 'Shared Room' },
  { icon: Sparkles, label: 'Villa' },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Tenant in Dhaka',
    avatar: 'PS',
    rating: 5,
    text: 'Found my dream apartment in just 3 days! The process was smooth and the landlord was super responsive.',
  },
  {
    name: 'Kabir Hossain',
    role: 'Landlord in Chittagong',
    avatar: 'KH',
    rating: 5,
    text: 'Managing all my properties from one dashboard is a game-changer. I get rental payments directly, zero hassle.',
  },
  {
    name: 'Nadia Islam',
    role: 'Tenant in Sylhet',
    avatar: 'NI',
    rating: 4,
    text: 'Secure payments and verified listings gave me real confidence. I\'d never rent any other way again.',
  },
];

export default function HomePage() {
  const { data: properties, isLoading } = useProperties();
  const featured = properties?.slice(0, 6) ?? [];

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative h-[560px] w-full overflow-hidden bg-secondary">
        <Image
          src="https://images.unsplash.com/photo-1594484208280-efa00f96fc21?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Modern home exterior"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <h1 className="font-display text-5xl leading-tight text-white sm:text-6xl">
            Find a place<br />you&apos;ll love to call home
          </h1>
          <p className="mt-4 max-w-md text-white/85">
            Browse verified listings, request a rental, and pay securely — all in one place.
          </p>

          <div className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-md bg-white p-2 shadow-xl">
            <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
            <Input
              placeholder="Search by location..."
              className="border-0 shadow-none focus-visible:ring-0"
            />
            <Link href="/properties">
              <Button variant="accent">Search</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="border-b border-border bg-accent">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-0 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center border-r border-white/20 px-6 py-8 last:border-r-0"
            >
              <span className="font-display text-3xl font-semibold text-white sm:text-4xl">
                {stat.value}
              </span>
              <span className="mt-1 text-sm text-white/80">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Featured Properties ── */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Featured</p>
            <h2 className="font-display text-3xl">Popular Properties</h2>
          </div>
          <Link href="/properties" className="text-sm font-semibold text-accent hover:underline">
            View all listings →
          </Link>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full" />
            ))}
          </div>
        )}

        {!isLoading && featured.length === 0 && (
          <p className="text-muted-foreground">No properties available right now.</p>
        )}

        {!isLoading && featured.length > 0 && (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>

      {/* ── Browse by Category ── */}
      <section className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Categories</p>
            <h2 className="font-display text-3xl">Browse by Property Type</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
              Whether you need a cozy studio or a family house, we have something for everyone.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={`/properties?category=${cat.label.toLowerCase().replace(' ', '-')}`}
                className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-background p-6 text-center transition-all hover:border-accent hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <cat.icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-medium">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Process</p>
            <h2 className="font-display text-3xl">How RentNest Works</h2>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                {i < STEPS.length - 1 && (
                  <div className="absolute left-[calc(50%+3.5rem)] top-7 hidden h-px w-[calc(100%-7rem)] border-t-2 border-dashed border-border sm:block" />
                )}
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="mt-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground mx-auto">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display text-lg">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">Reviews</p>
            <h2 className="font-display text-3xl">What Our Users Say</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col gap-4 rounded-xl border border-border bg-background p-6 shadow-sm"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < t.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`}
                    />
                  ))}
                </div>
                <p className="flex-1 text-sm text-muted-foreground">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {t.avatar}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Landlord CTA ── */}
      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="font-display text-3xl">Have a property to rent out?</h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Join hundreds of landlords listing on RentNest — manage requests and payments in one dashboard.
        </p>
        <Link href="/register">
          <Button variant="accent" size="lg" className="mt-6">
            Get Started as a Landlord
          </Button>
        </Link>
      </section>
    </div>
  );
}
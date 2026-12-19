'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useAuthStore } from '../../store/auth-store';
import { ThemeToggle } from './ThemeToggle';
import { ProfileDropdown } from './ProfileDropdown';
import { dashboardPathFor } from '@/lib/permissions';

const NAV_LINKS = [
  { href: '/properties', label: 'Properties' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

const DASHBOARD_PATH: Record<string, string> = {
  TENANT: '/dashboard/tenant',
  LANDLORD: '/dashboard/landlord',
  ADMIN: '/dashboard/admin',
};

export function Navbar() {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Link href="/" className="font-display text-xl tracking-tight sm:text-2xl" onClick={() => setMenuOpen(false)}>
          RentNest
        </Link>

        <nav className="hidden items-center gap-8 sm:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-foreground',
                pathname.startsWith(link.href) ? 'text-accent' : 'text-foreground/80'
              )}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={dashboardPathFor(user.role)}
              className={cn(
                'text-sm font-medium transition-colors hover:text-foreground',
                pathname.startsWith('/dashboard') ? 'text-accent' : 'text-foreground/80'
              )}
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle />
          {!user && (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-accent">
                Log in
              </Link>
              <Link href="/register">
                <Button variant="accent" size="sm">
                  Sign up
                </Button>
              </Link>
            </>
          )}
          {user && <ProfileDropdown />}
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <button
            className="p-2"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-border bg-background px-4 py-4 sm:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'rounded-md px-3 py-2.5 text-sm font-medium',
                  pathname.startsWith(link.href) ? 'bg-secondary text-accent' : 'text-foreground/80'
                )}
              >
                {link.label}
              </Link>
            ))}

            {user && (
              <Link
                href={DASHBOARD_PATH[user.role]}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'rounded-md px-3 py-2.5 text-sm font-medium',
                  pathname.startsWith('/dashboard') ? 'bg-secondary text-accent' : 'text-foreground/80'
                )}
              >
                Dashboard
              </Link>
            )}

            {!user && (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground/80"
                >
                  Log in
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="mt-2">
                  <Button variant="accent" className="w-full">
                    Sign up
                  </Button>
                </Link>
              </>
            )}

            {user && (
              <div className="mt-3 border-t border-border pt-3">
                <ProfileDropdown onClose={() => setMenuOpen(false)} />
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
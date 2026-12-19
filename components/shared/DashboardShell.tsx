'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Home, ListChecks, Users, Tag, LogOut, Menu, X,
  CreditCard, UserCircle, Settings, BarChart3, Building2, ClipboardList,
  ChevronDown, ScrollText, ShieldCheck, BadgeCheck, DoorOpen, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { hasPermission, type PermissionKey } from '@/lib/permissions';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  perm?: PermissionKey; // sub-admin needs this permission
  superOnly?: boolean; // Super Admin only
}

const NAV_ITEMS: Record<'TENANT' | 'LANDLORD' | 'ADMIN', NavItem[]> = {
  TENANT: [
    { label: 'Overview', href: '/dashboard/tenant', icon: LayoutDashboard },
    { label: 'Payments', href: '/dashboard/tenant/payments', icon: CreditCard },
    { label: 'Profile', href: '/dashboard/tenant/profile', icon: UserCircle },
    { label: 'Settings', href: '/dashboard/tenant/settings', icon: Settings },
  ],
  LANDLORD: [
    { label: 'Overview', href: '/dashboard/landlord', icon: LayoutDashboard },
    { label: 'My Listings', href: '/dashboard/landlord/listings', icon: DoorOpen },
    { label: 'Add Property', href: '/dashboard/landlord/properties/new', icon: Home },
    { label: 'Requests', href: '/dashboard/landlord/requests', icon: ListChecks },
    { label: 'Analytics', href: '/dashboard/landlord/analytics', icon: BarChart3 },
    { label: 'Profile', href: '/dashboard/landlord/profile', icon: UserCircle },
    { label: 'Settings', href: '/dashboard/landlord/settings', icon: Settings },
  ],
  ADMIN: [
    { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/dashboard/admin/users', icon: Users, perm: 'MANAGE_USERS' },
    { label: 'Properties', href: '/dashboard/admin/properties', icon: Building2, perm: 'MANAGE_PROPERTIES' },
    { label: 'Listing Review', href: '/dashboard/admin/listings', icon: BadgeCheck, perm: 'VERIFY_LISTINGS' },
    { label: 'Rentals', href: '/dashboard/admin/rentals', icon: ClipboardList, perm: 'VIEW_RENTALS' },
    { label: 'Categories', href: '/dashboard/admin/categories', icon: Tag, perm: 'MANAGE_CATEGORIES' },
    { label: 'Analytics', href: '/dashboard/admin/analytics', icon: BarChart3 },
    { label: 'Activity Logs', href: '/dashboard/admin/logs', icon: ScrollText, perm: 'VIEW_LOGS' },
    { label: 'Admin Team', href: '/dashboard/admin/team', icon: ShieldCheck, superOnly: true },
  ],
};

const PROFILE_PATH: Record<'TENANT' | 'LANDLORD' | 'ADMIN', string> = {
  TENANT: '/dashboard/tenant/profile',
  LANDLORD: '/dashboard/landlord/profile',
  ADMIN: '/dashboard/admin/users',
};

function ProfileMenu({ role }: { role: 'TENANT' | 'LANDLORD' | 'ADMIN' }) {
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium hover:bg-secondary"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent">
          <UserCircle className="h-4 w-4" />
        </span>
        <span className="hidden max-w-[120px] truncate sm:inline">{user?.name || user?.email}</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-48 rounded-md border border-border bg-card py-1 shadow-premium">
            {role !== 'ADMIN' && (
              <Link
                href={PROFILE_PATH[role]}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
              >
                <UserCircle className="h-4 w-4" />
                Profile
              </Link>
            )}
            <button
              onClick={logout}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive hover:bg-secondary"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function DashboardShell({
  role,
  children,
}: {
  role: 'TENANT' | 'LANDLORD' | 'ADMIN';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const items = NAV_ITEMS[role].filter((item) => {
    if (role !== 'ADMIN') return true;
    if (item.superOnly) return user?.role === 'SUPER_ADMIN';
    return item.perm ? hasPermission(user, item.perm) : true;
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const panelLabel =
    role === 'TENANT' ? 'Tenant' : role === 'LANDLORD' ? 'Landlord' : user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin';

  return (
    <div className="mx-auto flex max-w-7xl flex-col sm:flex-row">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:hidden">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {panelLabel} Panel
          </p>
          <p className="truncate font-display text-base">{user?.name || user?.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <ProfileMenu role={role} />
          <button onClick={() => setMobileNavOpen((o) => !o)} className="p-2" aria-label="Toggle nav">
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileNavOpen && (
        <nav className="space-y-1 border-b border-border px-4 py-3 sm:hidden">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium',
                  active ? 'bg-accent text-accent-foreground' : 'text-foreground/70 hover:bg-secondary'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border px-4 py-6 sm:block">
        <div className="mb-6 flex items-center justify-between px-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {panelLabel} Panel
            </p>
          </div>
        </div>
        <div className="mb-6 px-2">
          <ProfileMenu role={role} />
        </div>

        <nav className="space-y-1">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-foreground/70 hover:bg-secondary hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-6 sm:px-10 sm:py-8">{children}</div>
    </div>
  );
}
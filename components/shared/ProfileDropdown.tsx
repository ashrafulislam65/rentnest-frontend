'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LogOut, LayoutDashboard, UserCircle, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/auth-store';

const DASHBOARD_PATH: Record<string, string> = {
    TENANT: '/dashboard/tenant',
    LANDLORD: '/dashboard/landlord',
    ADMIN: '/dashboard/admin',
    SUPER_ADMIN: '/dashboard/admin',
};

const PROFILE_PATH: Record<string, string | null> = {
    TENANT: '/dashboard/tenant/profile',
    LANDLORD: '/dashboard/landlord/profile',
    ADMIN: null,
    SUPER_ADMIN: null,
};

const ROLE_LABEL: Record<string, string> = {
    TENANT: 'Tenant',
    LANDLORD: 'Landlord',
    ADMIN: 'Admin',
    SUPER_ADMIN: 'Super Admin',
};

export function ProfileDropdown({ onClose }: { onClose?: () => void }) {
    const { user, logout } = useAuthStore();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleOutsideClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    if (!user) return null;

    const initials = user.name
        ? user.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : '?';

    const dashboardHref = DASHBOARD_PATH[user.role] ?? '/dashboard/admin';
    const profileHref = PROFILE_PATH[user.role] ?? null;

    function handleItemClick() {
        setOpen(false);
        onClose?.();
    }

    function handleLogout() {
        setOpen(false);
        onClose?.();
        logout();
    }

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-expanded={open}
                aria-haspopup="true"
            >
                {/* Avatar */}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {initials}
                </span>
                <span className="hidden text-sm font-medium sm:block">{user.name.split(' ')[0]}</span>
                <ChevronDown
                    className={`hidden h-4 w-4 text-muted-foreground transition-transform sm:block ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right animate-in fade-in-0 zoom-in-95 rounded-xl border border-border bg-background shadow-xl">
                    {/* User info header */}
                    <div className="border-b border-border px-4 py-3">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        <span className="mt-1 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                            {ROLE_LABEL[user.role] ?? user.role}
                        </span>
                    </div>

                    {/* Menu items */}
                    <div className="py-1.5">
                        <Link
                            href={dashboardHref}
                            onClick={handleItemClick}
                            className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-secondary"
                        >
                            <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                            Dashboard
                        </Link>

                        {profileHref && (
                            <Link
                                href={profileHref}
                                onClick={handleItemClick}
                                className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-secondary"
                            >
                                <UserCircle className="h-4 w-4 text-muted-foreground" />
                                Profile
                            </Link>
                        )}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-border py-1.5">
                        <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 px-4 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/useAuth';
import { canAccessRole, dashboardPathFor } from '@/lib/permissions';
import { UserRole } from '../../types';
import { Skeleton } from '../ui/skeleton';

// Wrap each role dashboard's layout with this. Redirects away if the
// logged-in user's role doesn't match the dashboard they navigated to.
// SUPER_ADMIN may open every ADMIN page.
export function RoleGuard({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { data: user, isLoading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && !canAccessRole(user.role, role)) {
      router.replace(dashboardPathFor(user.role));
    }
  }, [isLoading, user, role, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!user || !canAccessRole(user.role, role)) return null;

  return <>{children}</>;
}
'use client';

import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { ProfileForm } from '@/components/shared/ProfileForm';

export default function TenantProfilePage() {
  return (
    <RoleGuard role="TENANT">
      <DashboardShell role="TENANT">
        <ProfileForm role="Tenant" />
      </DashboardShell>
    </RoleGuard>
  );
}
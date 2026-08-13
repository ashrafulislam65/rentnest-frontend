'use client';

import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { ProfileForm } from '@/components/shared/ProfileForm';

export default function TenantProfilePage() {
  return (
    <RoleGuard role="LANDLORD">
      <DashboardShell role="LANDLORD">
        <ProfileForm role="Landlord" />
      </DashboardShell>
    </RoleGuard>
  );
}
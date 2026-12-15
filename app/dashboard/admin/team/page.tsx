'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { RoleGuard } from '@/components/shared/RoleGuard';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AdminMember, useAdminTeam, useCreateAdmin, useUpdateAdmin } from '@/hooks/useAdminTeam';
import { PERMISSIONS } from '@/lib/permissions';
import { cn, formatDate } from '@/lib/utils';

function errorText(error: unknown) {
  if (isAxiosError(error)) return error.response?.data?.message ?? 'Request failed';
  return 'Something went wrong';
}

function PermissionPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const toggle = (key: string) =>
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {PERMISSIONS.map((p) => (
        <label key={p.key} className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-3">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={value.includes(p.key)}
            onChange={() => toggle(p.key)}
          />
          <span>
            <span className="block text-sm font-medium">{p.label}</span>
            <span className="block text-xs text-muted-foreground">{p.hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

function CreateAdminCard() {
  const create = useCreateAdmin();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate(
      { name, email, password, permissions },
      {
        onSuccess: () => {
          toast.success('Admin created');
          setName('');
          setEmail('');
          setPassword('');
          setPermissions([]);
        },
        onError: (err) => toast.error(errorText(err)),
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add a new admin</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="admin-name">Name</Label>
              <Input id="admin-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Email</Label>
              <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Temporary password</Label>
              <Input
                id="admin-password"
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>What can this admin do?</Label>
            <PermissionPicker value={permissions} onChange={setPermissions} />
          </div>
          <Button type="submit" variant="accent" disabled={create.isPending}>
            {create.isPending ? 'Creating...' : 'Create admin'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function AdminRow({ admin }: { admin: AdminMember }) {
  const update = useUpdateAdmin();
  const [draft, setDraft] = useState<string[]>(admin.permissions);

  const changed =
    draft.length !== admin.permissions.length || draft.some((k) => !admin.permissions.includes(k));

  const savePermissions = () =>
    update.mutate(
      { id: admin.id, permissions: draft },
      {
        onSuccess: () => toast.success('Permissions saved'),
        onError: (err) => toast.error(errorText(err)),
      }
    );

  const toggleActive = () =>
    update.mutate(
      { id: admin.id, isActive: admin.isBanned },
      {
        onSuccess: () => toast.success(admin.isBanned ? 'Admin activated' : 'Admin deactivated'),
        onError: (err) => toast.error(errorText(err)),
      }
    );

  return (
    <div className="space-y-4 rounded-md border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium">{admin.name}</p>
          <p className="text-sm text-muted-foreground">
            {admin.email} · added {formatDate(admin.createdAt)}
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-semibold',
            admin.isBanned ? 'bg-destructive/10 text-destructive' : 'bg-green-100 text-green-700'
          )}
        >
          {admin.isBanned ? 'Deactivated' : 'Active'}
        </span>
      </div>

      <PermissionPicker value={draft} onChange={setDraft} />

      <div className="flex flex-wrap gap-2">
        <Button variant="accent" onClick={savePermissions} disabled={!changed || update.isPending}>
          Save permissions
        </Button>
        <Button
          variant="outline"
          className={admin.isBanned ? '' : 'text-destructive'}
          onClick={toggleActive}
          disabled={update.isPending}
        >
          {admin.isBanned ? 'Activate' : 'Deactivate'}
        </Button>
      </div>
    </div>
  );
}

function TeamContent() {
  const { data: admins, isLoading, isError } = useAdminTeam();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Super admin</p>
        <h1 className="font-display text-3xl">Admin team</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add admins and choose exactly what each one is allowed to do. Deactivating an admin blocks them straight
          away.
        </p>
      </div>

      <CreateAdminCard />

      <Card>
        <CardHeader>
          <CardTitle>Current admins {admins ? `(${admins.length})` : ''}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading && <Skeleton className="h-40 w-full" />}
          {isError && <p className="text-destructive">Could not load the admin team.</p>}
          {admins && admins.length === 0 && <p className="text-muted-foreground">No admins yet.</p>}
          {admins?.map((a) => <AdminRow key={a.id} admin={a} />)}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminTeamPage() {
  return (
    <RoleGuard role="SUPER_ADMIN">
      <DashboardShell role="ADMIN">
        <TeamContent />
      </DashboardShell>
    </RoleGuard>
  );
}
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUpdateProfile } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth-store';

export function ProfileForm({ role }: { role: string }) {
  const { user } = useAuthStore();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '');

  return (
    <div className="max-w-lg space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Dashboard</p>
        <h1 className="font-display text-3xl">Profile</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {avatar ? (
              <div className="relative h-16 w-16 overflow-hidden rounded-full bg-muted">
                <Image src={avatar} alt="Avatar" fill className="object-cover" unoptimized />
              </div>
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <UserCircle className="h-9 w-9" />
              </div>
            )}
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="avatar">Profile picture URL</Label>
              <Input
                id="avatar"
                placeholder="https://..."
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={user?.email ?? ''} disabled />
            <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Input value={role} disabled />
          </div>
          <Button
            variant="accent"
            disabled={isPending || !name.trim()}
            onClick={() => updateProfile({ name: name.trim(), avatar: avatar.trim() || undefined })}
          >
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
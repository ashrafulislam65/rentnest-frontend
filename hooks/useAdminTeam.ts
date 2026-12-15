'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';
import type { ApiResponse } from '../types';

export interface AdminMember {
  id: string;
  name: string;
  email: string;
  isBanned: boolean;
  permissions: string[];
  createdAt: string;
}

export function useAdminTeam() {
  return useQuery({
    queryKey: ['admin-team'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AdminMember[]>>('/admin/admins');
      return res.data.data;
    },
  });
}

export function useCreateAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; email: string; password: string; permissions: string[] }) => {
      const res = await apiClient.post<ApiResponse<AdminMember>>('/admin/admins', input);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-team'] }),
  });
}

export function useUpdateAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: { id: string; permissions?: string[]; isActive?: boolean }) => {
      const res = await apiClient.patch<ApiResponse<AdminMember>>(`/admin/admins/${id}`, input);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-team'] }),
  });
}
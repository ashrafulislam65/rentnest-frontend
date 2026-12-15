'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { apiClient, getApiErrorMessage } from '../lib/api-client';
import { useAuthStore } from '../store/auth-store';
import type { ApiResponse, User, UserRole } from '../types';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

interface LoginResponse {
  token: string;
  user: User;
}

const DASHBOARD_PATH: Record<UserRole, string> = {
  ADMIN: '/dashboard/admin',
  SUPER_ADMIN: '/dashboard/admin',
  LANDLORD: '/dashboard/landlord',
  TENANT: '/dashboard/tenant',
};

export function useCurrentUser() {
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const token = Cookies.get('accessToken');
      if (!token) {
        setUser(null);
        return null;
      }
      try {
        const res = await apiClient.get<ApiResponse<User>>('/auth/me');
        setUser(res.data.data);
        return res.data.data;
      } catch {
        setUser(null);
        return null;
      }
    },
  });
}

export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload);
      return res.data.data;
    },
    onSuccess: ({ token, user }) => {
      // Cookie lifetime matches the 1-day JWT expiry on the server
      Cookies.set('accessToken', token, {
        expires: 1,
        sameSite: 'lax',
        secure: typeof window !== 'undefined' && window.location.protocol === 'https:',
      });

      setUser(user);
      queryClient.setQueryData(['me'], user);
      toast.success('Logged in successfully');

      // Honour ?redirect=... (set by proxy.ts), but only for same-site dashboard/property paths
      const redirect = searchParams.get('redirect');
      const safeRedirect =
        redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;
      router.push(safeRedirect ?? DASHBOARD_PATH[user.role]);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await apiClient.post<ApiResponse<User>>('/auth/register', payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Account created. Please log in.');
      router.push('/login');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { name: string; avatar?: string }) => {
      const res = await apiClient.patch<ApiResponse<User>>('/auth/profile', payload);
      return res.data.data;
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.success('Profile updated');
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
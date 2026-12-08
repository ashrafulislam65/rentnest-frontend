'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';
import type { ApiResponse, RentalStatus, UserRole } from '../types';

export interface UserBrief {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  user: UserBrief | null;
  role: UserRole | null;
  action: string;
  status: 'SUCCESS' | 'FAILED';
  entityType: string | null;
  entityId: string | null;
  rentalRequestId: string | null;
  metadata: Record<string, unknown> | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface LogFilters {
  page?: number;
  limit?: number;
  q?: string;
  action?: string;
  status?: string;
  rentalRequestId?: string;
  from?: string;
  to?: string;
}

interface LogsResponse {
  success: boolean;
  data: ActivityLog[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export function useActivityLogs(filters: LogFilters) {
  return useQuery({
    queryKey: ['activity-logs', filters],
    queryFn: async () => {
      const res = await apiClient.get<LogsResponse>('/admin/logs', { params: filters });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}

export interface RentalTimeline {
  rental: {
    id: string;
    status: RentalStatus;
    startDate: string;
    endDate: string;
    createdAt: string;
    tenant: UserBrief;
    property: { id: string; title: string; location: string; price: number; landlord: UserBrief };
    payment: {
      id: string;
      amount: number;
      status: string;
      transactionId: string;
      paidAt: string | null;
    } | null;
  };
  events: ActivityLog[];
  tenantRecent: ActivityLog[];
}

export function useRentalTimeline(id: string) {
  return useQuery({
    queryKey: ['rental-timeline', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<RentalTimeline>>(`/admin/rentals/${id}/timeline`);
      return res.data.data;
    },
    enabled: !!id,
  });
}